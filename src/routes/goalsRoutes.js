const express = require('express');
const rotas = express.Router();

const goalsController = require('../controllers/goalsController');

rotas.get('/', goalsController.list);
rotas.post('/', goalsController.create);
rotas.get('/:id', goalsController.get);
rotas.put('/:id', goalsController.update);
rotas.delete('/:id', goalsController.remove);
rotas.post('/:id/contributions', goalsController.contribution);
rotas.get('/:id/history', goalsController.history);

module.exports = rotas;
