const { Op } = require('sequelize');

const {
    Accounts,
    Transactions,
    FinancialMovements,
    Categories
} = require('../models');


function getPeriod(query) {
    const currentDate = new Date();

    return {
        month: Math.min(12, Math.max(1, Number(query.month) || currentDate.getMonth() + 1)),
        year: Number(query.year) || currentDate.getFullYear()
    };

}

function getDateBounds({ month, year }) {
    return {
        start: `${year}-${String(month).padStart(2, '0')}-01`,
        end: `${year}-${String(month).padStart(2, '0')}-${new Date(year, month, 0).getDate()}`
    };

}

function sumAmount(rows) {
    return rows.reduce((total, row) => total + Number(row.amount || 0), 0);

}

async function summary(request, response) {
    const period = getPeriod(request.query);

    const bounds = getDateBounds(period);

    const userId = request.user.id;


    const [accounts, transactions, periodMovements, previousMovements] = await Promise.all([
        Accounts.findAll({ where: { user_id: userId } }),
        Transactions.findAll({
            where: {
                user_id: userId,
                status: { [Op.ne]: 'canceled' },
                competence_date: { [Op.between]: [bounds.start, bounds.end] }
            },
            attributes: ['type', 'amount', 'status', 'payment_date', 'competence_date']
        }),
        FinancialMovements.findAll({
            where: {
                user_id: userId,
                movement_date: { [Op.between]: [bounds.start, bounds.end] }
            }
        }),
        FinancialMovements.findAll({
            where: {
                user_id: userId,
                movement_date: { [Op.lt]: bounds.start }
            }
        })
    ]);


    const realizedTransactions = transactions.filter((transaction) => {
        const realizedStatus = transaction.type === 'income' ? 'received' : 'paid';
        return transaction.status === realizedStatus
            && transaction.payment_date >= bounds.start
            && transaction.payment_date <= bounds.end;
    });


    const pendingTransactions = transactions.filter((transaction) =>
        ['pending', 'overdue'].includes(transaction.status)
    );


    const totalIncome = sumAmount(transactions.filter((transaction) => transaction.type === 'income'));

    const totalExpense = sumAmount(transactions.filter((transaction) => transaction.type === 'expense'));

    const realizedIncome = sumAmount(realizedTransactions.filter((transaction) => transaction.type === 'income'));

    const realizedExpense = sumAmount(realizedTransactions.filter((transaction) => transaction.type === 'expense'));

    const pendingIncome = sumAmount(pendingTransactions.filter((transaction) => transaction.type === 'income'));

    const pendingExpense = sumAmount(pendingTransactions.filter((transaction) => transaction.type === 'expense'));


    const initialBalance = accounts.reduce((total, account) => total + Number(account.initial_balance || 0), 0);

    const movementBalance = [...previousMovements, ...periodMovements].reduce(
        (total, movement) => total + (movement.type === 'income' ? 1 : -1) * Number(movement.amount),
        initialBalance
    );


    return response.json({
        total_balance: movementBalance,
        total_income: totalIncome,
        total_expense: totalExpense,
        monthly_result: totalIncome - totalExpense,
        realized_income: realizedIncome,
        realized_expense: realizedExpense,
        pending_income: pendingIncome,
        pending_expenses: pendingExpense,
        paid_expenses: realizedExpense,
        received_income: realizedIncome,
        transactions_count: transactions.length
    });

}

async function expensesByCategory(request, response) {
    const period = getPeriod(request.query);

    const bounds = getDateBounds(period);

    const rows = await Transactions.findAll({
        where: {
            user_id: request.user.id,
            type: 'expense',
            status: { [Op.ne]: 'canceled' },
            competence_date: { [Op.between]: [bounds.start, bounds.end] }
        },
        include: [{
            model: Categories,
            as: 'category',
            attributes: ['name', 'color']
        }]
    });


    const grouped = new Map();

    for (const transaction of rows) {
        const name = transaction.category?.name || 'Sem categoria';

        const current = grouped.get(name) || {
            name,
            color: transaction.category?.color || null,
            total: 0
        };

        current.total += Number(transaction.amount);

        grouped.set(name, current);

    }

    return response.json([...grouped.values()].sort((first, second) => second.total - first.total));

}

async function monthlyComparison(request, response) {
    const { year } = getPeriod(request.query);

    const rows = await Transactions.findAll({
        where: {
            user_id: request.user.id,
            status: { [Op.ne]: 'canceled' },
            competence_date: {
                [Op.between]: [`${year}-01-01`, `${year}-12-31`]
            }
        },
        attributes: ['type', 'amount', 'competence_date']
    });


    const monthlyData = Array.from({ length: 12 }, (_, index) => ({
        month: index + 1,
        label: new Date(year, index).toLocaleString('pt-BR', { month: 'short' }),
        income: 0,
        expense: 0
    }));


    for (const transaction of rows) {
        const monthIndex = Number(transaction.competence_date.slice(5, 7)) - 1;

        const field = transaction.type === 'income' ? 'income' : 'expense';

        monthlyData[monthIndex][field] += Number(transaction.amount);

    }

    return response.json(monthlyData);

}

async function cashFlow(request, response) {
    const period = getPeriod(request.query);

    const bounds = getDateBounds(period);

    const userId = request.user.id;


    const [periodMovements, previousMovements, accounts] = await Promise.all([
        FinancialMovements.findAll({
            where: {
                user_id: userId,
                movement_date: { [Op.between]: [bounds.start, bounds.end] }
            },
            order: [['movement_date', 'ASC'], ['id', 'ASC']]
        }),
        FinancialMovements.findAll({
            where: { user_id: userId, movement_date: { [Op.lt]: bounds.start } }
        }),
        Accounts.findAll({ where: { user_id: userId } })
    ]);


    let balance = accounts.reduce((total, account) => total + Number(account.initial_balance || 0), 0);

    balance += previousMovements.reduce(
        (total, movement) => total + (movement.type === 'income' ? 1 : -1) * Number(movement.amount),
        0
    );


    const dailyChanges = new Map();

    for (const movement of periodMovements) {
        const change = (movement.type === 'income' ? 1 : -1) * Number(movement.amount);

        dailyChanges.set(movement.movement_date, (dailyChanges.get(movement.movement_date) || 0) + change);

    }

    const result = [];

    for (const [day, change] of [...dailyChanges.entries()].sort(([first], [second]) => first.localeCompare(second))) {
        balance += change;

        result.push({
            date: day,
            label: `${day.slice(8, 10)}/${day.slice(5, 7)}`,
            balance
        });

    }

    return response.json(result);

}

async function recent(request, response) {
    const rows = await Transactions.findAll({
        where: {
            user_id: request.user.id,
            status: { [Op.ne]: 'canceled' }
        },
        order: [['created_at', 'DESC'], ['id', 'DESC']],
        limit: 8
    });


    return response.json(rows);

}

module.exports = {
    summary,
    expensesByCategory,
    monthlyComparison,
    cashFlow,
    recent
};

