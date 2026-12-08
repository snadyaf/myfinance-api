const bcrypt = require('bcrypt');
const Users = require('../models/Users');

async function createUser(req, res) {
    try {
        const {
            name,
            email,
            password,
            phone,
            birth_date
        } = req.body;

        // Valida os campos obrigatórios
        if (!name || !email || !password) {
            return res.status(400).json({
                mensagem: 'Nome, e-mail e senha são obrigatórios.'
            });
        }

        // Valida senha
        if (password.length < 8) {
            return res.status(400).json({
                mensagem: 'A senha deve possuir pelo menos 8 caracteres.'
            });
        }

        // Verifica se o e-mail já está cadastrado
        const emailExistente = await Users.findOne({
            where: { email }
        });

        if (emailExistente) {
            return res.status(409).json({
                mensagem: 'Este e-mail já está cadastrado.'
            });
        }

        // Criptografa a senha
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Cria o usuário
        const novoUsuario = await Users.create({
            name,
            email,
            password: passwordHash,
            phone,
            birth_date
        });

        // Retorna os dados sem a senha
        return res.status(201).json({
            mensagem: 'Usuário cadastrado com sucesso!',
            usuario: {
                id: novoUsuario.id,
                name: novoUsuario.name,
                email: novoUsuario.email,
                phone: novoUsuario.phone,
                birth_date: novoUsuario.birth_date,
                role: novoUsuario.role,
                status: novoUsuario.status,
                created_at: novoUsuario.created_at
            }
        });

    } catch (error) {
        console.error('Erro ao cadastrar usuário:', error);

        // Trata duplicidade de email
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                mensagem: 'Este e-mail já está cadastrado.'
            });
        }

        return res.status(500).json({
            mensagem: 'Erro interno ao cadastrar usuário.'
        });
    }
}

module.exports = {
    createUser
};
