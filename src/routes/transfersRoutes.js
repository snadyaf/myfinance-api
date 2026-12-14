const express = require('express');
const rotas = express.Router();

const transfersController = require('../controllers/transfersController');

rotas.get('/', transfersController.list);
rotas.post('/', transfersController.create);
rotas.get('/:id', transfersController.get);
rotas.delete('/:id', transfersController.cancel);

module.exports = rotas;
