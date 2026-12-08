
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Users = require('../models/Users');

// Gera o token JWT
function generateToken(user) {
    return jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '1d'
        }
    );
}

// Cadastro de usuário
async function register(req, res) {
    try {
        const {
            name,
            email,
            password,
            phone,
            birth_date
        } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                mensagem: 'Nome, e-mail e senha são obrigatórios.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                mensagem: 'A senha deve possuir pelo menos 8 caracteres.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await Users.findOne({
            where: { email: normalizedEmail }
        });

        if (existingUser) {
            return res.status(409).json({
                mensagem: 'Este e-mail já está cadastrado.'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await Users.create({
            name: name.trim(),
            email: normalizedEmail,
            password: passwordHash,
            phone,
            birth_date
        });

        return res.status(201).json({
            mensagem: 'Usuário cadastrado com sucesso!',
            usuario: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                birth_date: user.birth_date,
                role: user.role,
                status: user.status
            }
        });

    } catch (error) {
        console.error('Erro no cadastro:', error);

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

// Login
async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                mensagem: 'E-mail e senha são obrigatórios.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await Users.findOne({
            where: { email: normalizedEmail }
        });

        if (!user) {
            return res.status(401).json({
                mensagem: 'E-mail ou senha inválidos.'
            });
        }

        if (user.status !== 'active') {
            return res.status(403).json({
                mensagem: 'Usuário inativo. Entre em contato com o suporte.'
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                mensagem: 'E-mail ou senha inválidos.'
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Erro no login:', error);

        return res.status(500).json({
            mensagem: 'Erro interno ao realizar login.'
        });
    }
}

// Usuário autenticado
async function me(req, res) {
    try {
        const user = await Users.findByPk(req.user.id, {
            attributes: {
                exclude: ['password']
            }
        });

        if (!user || user.status !== 'active') {
            return res.status(401).json({
                mensagem: 'Usuário não encontrado ou inativo.'
            });
        }

        return res.status(200).json({
            user
        });

    } catch (error) {
        console.error('Erro ao buscar usuário:', error);

        return res.status(500).json({
            mensagem: 'Erro ao consultar usuário.'
        });
    }
}

module.exports = {
    register,
    login,
    me
};
