const express = require('express');
const rotas = express.Router();

const invoicesController = require('../controllers/invoicesController');

rotas.get('/:id', invoicesController.get);
rotas.patch('/:id/pay', invoicesController.pay);

module.exports = rotas;
