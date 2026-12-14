const express = require('express');
const rotas = express.Router();

const accountsController = require('../controllers/accountsController');

rotas.get('/', accountsController.list);
rotas.get('/:id/balance', accountsController.balance);
rotas.get('/:id', accountsController.get);
rotas.post('/', accountsController.create);
rotas.put('/:id', accountsController.update);
rotas.delete('/:id', accountsController.remove);

module.exports = rotas;
