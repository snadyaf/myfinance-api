const express = require('express');
const rotas = express.Router();

const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

rotas.post('/register', authController.register);
rotas.post('/login', authController.login);
rotas.post('/forgot-password', authController.forgotPassword);
rotas.post('/reset-password', authController.resetPassword);
rotas.get('/me', authMiddleware, authController.me);

module.exports = rotas;
