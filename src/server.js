require('dotenv').config();

const express = require('express');
const sequelize = require('./config/database');

const usersRoutes = require('./routes/usersRoutes');

// Importação dos Models
require('./models/Users');
require('./models/Accounts');

const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(express.json());
app.use('/api/users', usersRoutes);
app.use('/api/auth', authRoutes);

// Rota principal
app.get('/', (req, res) => {
    res.json({
        mensagem: 'API MyFinance funcionando!'
    });
});

// Inicialização do servidor
async function iniciarServidor() {
    try {
        await sequelize.authenticate();

        console.log('Conectado ao PostgreSQL com sucesso!');

        await sequelize.sync();

        console.log('Tabelas sincronizadas!');

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, () => {
            console.log(`Servidor rodando na porta ${PORT}`);
        });

    } catch (error) {
        console.error('Erro ao iniciar aplicação:', error);
        process.exit(1);
    }
}

iniciarServidor();