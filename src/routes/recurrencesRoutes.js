const express = require('express');
const rotas = express.Router();

const recorrenciaController = require('../controllers/recurrencesController');

rotas.get('/', recorrenciaController.list);
rotas.post('/', recorrenciaController.create);
rotas.put('/:id', recorrenciaController.update);
rotas.patch('/:id/pause', recorrenciaController.pause);
rotas.patch('/:id/resume', recorrenciaController.resume);
rotas.delete('/:id', recorrenciaController.close);

module.exports = rotas;
