require('dotenv').config();

const express = require('express');
const { sequelize, Categories } = require('./models');
const { runRecurringExpenses } = require('./jobs/recurringExpensesJob');
const auth = require('./middlewares/authMiddleware');
const errorHandler = require('./middlewares/errorMiddleware');

const app = express();

const allowedOrigins = [
    'http://localhost:5173',
    'https://myfinance-app-eight.vercel.app',
    'https://myfinance-g77m0jpa0-my-finance-95a2.vercel.app'
];
app.use((request, response, next) => {
    const origin = request.headers.origin;

    if (allowedOrigins.includes(origin)) {
        response.setHeader('Access-Control-Allow-Origin', origin);
    }

    response.setHeader(
        'Access-Control-Allow-Methods',
        'GET, POST, PUT, PATCH, DELETE, OPTIONS'
    );

    response.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization'
    );

    response.setHeader('Vary', 'Origin');

    if (request.method === 'OPTIONS') {
        return response.sendStatus(204);
    }

    next();
});

app.use(express.json({ limit: '1mb' }));

const authHits = new Map();

app.use('/api/auth', (request, response, next) => {
    const key = request.ip || 'unknown';
    const now = Date.now();
    const entry = authHits.get(key) || { count: 0, start: now };

    if (now - entry.start > 15 * 60 * 1000) {
        entry.count = 0;
        entry.start = now;
    }

    entry.count++;
    authHits.set(key, entry);

    if (entry.count > 100) {
        return response.status(429).json({
            mensagem: 'Muitas tentativas. Aguarde antes de tentar novamente.'
        });
    }

    next();
}, require('./routes/authRoutes'));

app.get('/', (request, response) => {
    response.json({ mensagem: 'API MyFinance funcionando!' });
});

app.use('/api', auth);
app.use('/api/users', require('./routes/usersRoutes'));
app.use('/api/accounts', require('./routes/accountsRoutes'));
app.use('/api/categories', require('./routes/categoriesRoutes'));
app.use('/api/transactions', require('./routes/transactionsRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/reports', require('./routes/reportsRoutes'));
app.use('/api/recurrences', require('./routes/recurrencesRoutes'));
app.use('/api/credit-cards', require('./routes/creditCardsRoutes'));
app.use('/api/purchases', require('./routes/purchasesRoutes'));
app.use('/api/invoices', require('./routes/invoicesRoutes'));
app.use('/api/transfers', require('./routes/transfersRoutes'));
app.use('/api/goals', require('./routes/goalsRoutes'));
app.use('/api/budgets', require('./routes/budgetsRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.use((request, response) => {
    response.status(404).json({ mensagem: 'Rota não encontrada.' });
});

app.use(errorHandler);

async function start() {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET não configurado no .env');
        }

        await sequelize.authenticate();
        console.log('PostgreSQL conectado.');

        await sequelize.sync();
        console.log('Modelos sincronizados.');

        await runRecurringExpenses();
        setInterval(() => {
            runRecurringExpenses().catch(error => {
                console.error('Erro ao gerar recorrências:', error);
            });
        }, 24 * 60 * 60 * 1000).unref();

        const defaultCategories = [
            ['Alimentação', 'expense', '#DC2626'],
            ['Moradia', 'expense', '#2563EB'],
            ['Transporte', 'expense', '#F59E0B'],
            ['Saúde', 'expense', '#16A34A'],
            ['Educação', 'expense', '#7C3AED'],
            ['Lazer', 'expense', '#DB2777'],
            ['Compras', 'expense', '#0891B2'],
            ['Contas domésticas', 'expense', '#64748B'],
            ['Assinaturas', 'expense', '#0D9488'],
            ['Viagens', 'expense', '#EA580C'],
            ['Outros', 'expense', '#6B7280'],
            ['Salário', 'income', '#16A34A'],
            ['Freelance', 'income', '#2563EB'],
            ['Vendas', 'income', '#0891B2'],
            ['Investimentos', 'income', '#7C3AED'],
            ['Rendimentos', 'income', '#0D9488'],
            ['Outros', 'income', '#6B7280']
        ];

        for (const [name, type, color] of defaultCategories) {
            await Categories.findOrCreate({
                where: { user_id: null, name, type },
                defaults: {
                    user_id: null,
                    name,
                    type,
                    color,
                    is_default: true,
                    status: 'active'
                }
            });
        }

        const port = process.env.PORT || 3000;
        app.listen(port, () => {
            console.log(`MyFinance API em http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Falha ao iniciar MyFinance:', error);
        process.exit(1);
    }
}

if (require.main === module) {
    start();
}

module.exports = app;
