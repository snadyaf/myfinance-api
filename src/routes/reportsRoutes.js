const express = require('express');
const rotas = express.Router();

const reportsController = require('../controllers/reportsController');

rotas.get('/income', reportsController.income);
rotas.get('/expenses', reportsController.expenses);
rotas.get('/cash-flow', reportsController.cashFlow);
rotas.get('/export/csv', reportsController.exportCsv);

module.exports = rotas;
