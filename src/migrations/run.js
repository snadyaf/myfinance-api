// Migração inicial idempotente: sincroniza as tabelas declaradas nos models Sequelize.
// Execute com `npm run db:migrate` após configurar o .env.
require('dotenv').config();

const {sequelize}=require('../models');

(async()=>{try{await sequelize.authenticate();await sequelize.sync();console.log('Estrutura do MyFinance sincronizada.')}catch(error){console.error('Falha na migração:',error);process.exitCode=1}finally{await sequelize.close()}})();

