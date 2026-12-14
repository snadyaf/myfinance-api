const {
    RecurringExpenses,
    Accounts,
    Categories
} = require('../models');
const { Op } = require('sequelize');

async function list(request, response) {
    const recurringExpenses = await RecurringExpenses.findAll({
        where: { user_id: request.user.id },
        order: [['next_occurrence', 'ASC']]
    });

    return response.json(recurringExpenses);
}

async function create(request, response) {
    const {
        account_id,
        category_id,
        description,
        amount,
        frequency,
        start_date,
        next_occurrence
    } = request.body;

    const allowedFrequencies = [
        'weekly',
        'monthly',
        'bimonthly',
        'quarterly',
        'semiannual',
        'annual'
    ];

    if (
        !account_id ||
        !category_id ||
        !description ||
        !(Number(amount) > 0) ||
        !allowedFrequencies.includes(frequency) ||
        !start_date ||
        !next_occurrence
    ) {
        return response.status(400).json({
            mensagem: 'Dados da recorrência inválidos.'
        });
    }

    const [account, category] = await Promise.all([
        Accounts.findOne({
            where: {
                id: account_id,
                user_id: request.user.id
            }
        }),
        Categories.findOne({
            where: {
                id: category_id,
                status: 'active',
                [Op.or]: [
                    { user_id: request.user.id },
                    { user_id: null }
                ]
            }
        })
    ]);

    if (!account || !category || category.type !== 'expense') {
        return response.status(400).json({
            mensagem: 'Conta ou categoria de despesa inválida.'
        });
    }

    const recurringExpense = await RecurringExpenses.create({
        ...request.body,
        user_id: request.user.id,
        status: 'active'
    });

    return response.status(201).json(recurringExpense);
}

async function update(request, response) {
    const recurringExpense = await RecurringExpenses.findOne({
        where: {
            id: request.params.id,
            user_id: request.user.id
        }
    });

    if (!recurringExpense) {
        return response.status(404).json({
            mensagem: 'Recorrência não encontrada.'
        });
    }

    await recurringExpense.update({
        account_id: request.body.account_id ?? recurringExpense.account_id,
        category_id: request.body.category_id ?? recurringExpense.category_id,
        description: request.body.description ?? recurringExpense.description,
        amount: request.body.amount ?? recurringExpense.amount,
        frequency: request.body.frequency ?? recurringExpense.frequency,
        start_date: request.body.start_date ?? recurringExpense.start_date,
        end_date: request.body.end_date ?? recurringExpense.end_date,
        next_occurrence: request.body.next_occurrence ?? recurringExpense.next_occurrence
    });

    return response.json(recurringExpense);
}

async function pause(request, response) {
    return changeStatus(request, response, 'paused');
}

async function resume(request, response) {
    return changeStatus(request, response, 'active');
}

async function close(request, response) {
    return changeStatus(request, response, 'ended');
}

async function changeStatus(request, response, status) {
    const recurringExpense = await RecurringExpenses.findOne({
        where: {
            id: request.params.id,
            user_id: request.user.id
        }
    });

    if (!recurringExpense) {
        return response.status(404).json({
            mensagem: 'Recorrência não encontrada.'
        });
    }

    await recurringExpense.update({ status });

    return response.json(recurringExpense);
}

module.exports = {
    list,
    create,
    update,
    pause,
    resume,
    close
};
