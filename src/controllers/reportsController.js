const { Op } = require('sequelize');
const { Transactions, FinancialMovements, Categories, Accounts } = require('../models');

function buildTransactionFilters(request, type) {
    const filters = {
        user_id: request.user.id,
        type,
        status: { [Op.ne]: 'canceled' }
    };

    if (request.query.from || request.query.to) {
        filters.competence_date = {};
        if (request.query.from) filters.competence_date[Op.gte] = request.query.from;
        if (request.query.to) filters.competence_date[Op.lte] = request.query.to;
    }

    if (request.query.category_id) filters.category_id = request.query.category_id;
    if (request.query.account_id) filters.account_id = request.query.account_id;
    return filters;
}

async function aggregate(request, response, type) {
    const rows = await Transactions.findAll({
        where: buildTransactionFilters(request, type),
        include: [{ model: Categories, as: 'category', attributes: ['name'] }]
    });

    let total = 0;
    let realized = 0;
    let pending = 0;
    const grouped = new Map();

    for (const transaction of rows) {
        const amount = Number(transaction.amount);
        total += amount;

        const realizedStatus = type === 'income' ? 'received' : 'paid';
        if (transaction.status === realizedStatus) {
            realized += amount;
        } else if (['pending', 'overdue'].includes(transaction.status)) {
            pending += amount;
        }

        const categoryName = transaction.category?.name || 'Sem categoria';
        grouped.set(categoryName, (grouped.get(categoryName) || 0) + amount);
    }

    return response.json({
        total,
        realized,
        pending,
        by_category: [...grouped.entries()].map(([name, categoryTotal]) => ({
            name,
            total: categoryTotal
        }))
    });
}

async function income(request, response) {
    return aggregate(request, response, 'income');
}

async function expenses(request, response) {
    return aggregate(request, response, 'expense');
}

async function cashFlow(request, response) {
    const filters = { user_id: request.user.id };
    if (request.query.from || request.query.to) {
        filters.movement_date = {};
        if (request.query.from) filters.movement_date[Op.gte] = request.query.from;
        if (request.query.to) filters.movement_date[Op.lte] = request.query.to;
    }

    const [movements, accounts] = await Promise.all([
        FinancialMovements.findAll({ where: filters }),
        Accounts.findAll({ where: { user_id: request.user.id } })
    ]);

    const initialBalance = accounts.reduce((total, account) => total + Number(account.initial_balance || 0), 0);
    const previousMovements = request.query.from
        ? await FinancialMovements.findAll({
            where: {
                user_id: request.user.id,
                movement_date: { [Op.lt]: request.query.from }
            }
        })
        : [];

    const openingBalance = initialBalance + previousMovements.reduce(
        (total, movement) => total + (movement.type === 'income' ? 1 : -1) * Number(movement.amount),
        0
    );
    const inflow = movements
        .filter((movement) => movement.type === 'income')
        .reduce((total, movement) => total + Number(movement.amount), 0);
    const outflow = movements
        .filter((movement) => movement.type === 'expense')
        .reduce((total, movement) => total + Number(movement.amount), 0);

    return response.json({
        opening_balance: openingBalance,
        inflow,
        outflow,
        closing_balance: openingBalance + inflow - outflow
    });
}

async function exportCsv(request, response) {
    const type = request.query.report === 'expenses' ? 'expense' : 'income';
    const rows = await Transactions.findAll({
        where: buildTransactionFilters(request, type),
        include: [{ model: Categories, as: 'category', attributes: ['name'] }]
    });

    const escapeCsv = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const csv = [
        'descricao;tipo;valor;categoria;competencia;vencimento;status',
        ...rows.map((transaction) => [
            transaction.description,
            transaction.type,
            transaction.amount,
            transaction.category?.name,
            transaction.competence_date,
            transaction.due_date,
            transaction.status
        ].map(escapeCsv).join(';'))
    ].join('\n');

    response.setHeader('Content-Type', 'text/csv; charset=utf-8');
    response.setHeader('Content-Disposition', 'attachment; filename="myfinance-relatorio.csv"');
    return response.send('\ufeff' + csv);
}

module.exports = { income, expenses, cashFlow, exportCsv };
