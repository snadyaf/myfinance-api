const express = require('express');
const rotas = express.Router();

const dashboardController = require('../controllers/dashboardController');

rotas.get('/summary', dashboardController.summary);
rotas.get('/cash-flow', dashboardController.cashFlow);
rotas.get('/expenses-by-category', dashboardController.expensesByCategory);
rotas.get('/monthly-comparison', dashboardController.monthlyComparison);
rotas.get('/recent-transactions', dashboardController.recent);

module.exports = rotas;
