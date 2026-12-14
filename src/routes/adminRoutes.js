const express = require('express');
const rotas = express.Router();

const adminController = require('../controllers/adminController');

rotas.use((request, response, next) => {
    if (request.user.role === 'admin') return next();
    return response.status(403).json({ mensagem: 'Acesso restrito ao administrador.' });
});
rotas.get('/users', adminController.users);
rotas.patch('/users/:id/status', adminController.updateUserStatus);
rotas.get('/indicators', adminController.indicators);

module.exports = rotas;
