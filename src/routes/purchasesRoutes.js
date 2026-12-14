const express = require('express');
const rotas = express.Router();

const purchasesController = require('../controllers/purchasesController');

rotas.get('/', purchasesController.list);
rotas.post('/', purchasesController.create);
rotas.get('/:id/installments', purchasesController.installments);
rotas.get('/:id', purchasesController.get);
rotas.delete('/:id', purchasesController.remove);

module.exports = rotas;
