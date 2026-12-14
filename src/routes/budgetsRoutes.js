const express = require('express');
const rotas = express.Router();

const budgetsController = require('../controllers/budgetsController');

rotas.get('/', budgetsController.list);
rotas.post('/', budgetsController.create);
rotas.get('/:id/progress', budgetsController.progress);
rotas.get('/:id', budgetsController.get);
rotas.put('/:id', budgetsController.update);

module.exports = rotas;
