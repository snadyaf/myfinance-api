const express = require('express');
const rotas = express.Router();

const usersController = require('../controllers/usersController');

rotas.get('/profile', usersController.profile);
rotas.put('/profile', usersController.updateProfile);
rotas.put('/password', usersController.changePassword);
rotas.delete('/account', usersController.deleteAccount);

module.exports = rotas;
