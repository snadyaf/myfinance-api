const express = require('express');
const rotas = express.Router();

const categoriesController = require('../controllers/categoriesController');

rotas.get('/', categoriesController.list);
rotas.post('/', categoriesController.create);
rotas.put('/:id', categoriesController.update);
rotas.delete('/:id', categoriesController.remove);

module.exports = rotas;
