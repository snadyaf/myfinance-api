const express = require('express');
const rotas = express.Router();

const creditCardsController = require('../controllers/creditCardsController');

rotas.get('/', creditCardsController.list);
rotas.post('/', creditCardsController.create);
rotas.get('/:id/invoices', creditCardsController.invoices);
rotas.put('/:id', creditCardsController.update);
rotas.delete('/:id', creditCardsController.remove);

module.exports = rotas;
