const express = require('express');
const rotas = express.Router();

const transactionsController = require('../controllers/transactionsController');

rotas.get('/', transactionsController.list);
rotas.get('/:id', transactionsController.get);
rotas.post('/', transactionsController.create);
rotas.put('/:id', transactionsController.update);
rotas.delete('/:id', transactionsController.cancel);
rotas.patch('/:id/pay', transactionsController.pay);
rotas.patch('/:id/receive', transactionsController.receive);

module.exports = rotas;
