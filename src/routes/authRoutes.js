
const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

// Cadastro
router.post('/register', authController.register);

// Login
router.post('/login', authController.login);

// Dados do usuário autenticado
router.get('/me', authMiddleware, authController.me);

module.exports = router;
