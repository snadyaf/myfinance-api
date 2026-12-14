const bcrypt = require('bcrypt');

const jwt = require('jsonwebtoken');

const crypto = require('crypto');

const { Op } = require('sequelize');

const { Users, PasswordResets } = require('../models');


function generateToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });

}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

async function sendPasswordResetEmail(user, resetUrl) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) throw new Error('E-mail não configurado: defina RESEND_API_KEY e EMAIL_FROM.');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [user.email],
      subject: 'Redefinição de senha - MyFinance',
      html: `<div style="font-family:Arial,sans-serif;color:#202515;line-height:1.6;max-width:560px;margin:auto"><h2 style="color:#394508">Olá, ${escapeHtml(user.name)}!</h2><p>Recebemos uma solicitação para redefinir a senha da sua conta MyFinance.</p><p><a href="${resetUrl}" style="display:inline-block;padding:12px 20px;border-radius:8px;background:#619111;color:#fff;text-decoration:none;font-weight:bold">Criar nova senha</a></p><p>Este link expira em 30 minutos e só pode ser utilizado uma vez.</p><p>Se você não solicitou a alteração, ignore este e-mail. Sua senha atual continuará a mesma.</p><p style="color:#777;font-size:12px">MyFinance</p></div>`
    })
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error('Falha ao enviar e-mail pelo Resend:', response.status, detail);
    throw new Error('Não foi possível enviar o e-mail de recuperação. Verifique a configuração do serviço de e-mail.');
  }
}

async function register(request, response) {
  try {
    const { name, email, password, phone, birth_date } = request.body;
    if (!name || !email || !password) return response.status(400).json({ mensagem: 'Nome, e-mail e senha são obrigatórios.' });
    if (password.length < 8) return response.status(400).json({ mensagem: 'A senha deve possuir pelo menos 8 caracteres.' });
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await Users.findOne({ where: { email: normalizedEmail } });
    if (existingUser) return response.status(409).json({ mensagem: 'Este e-mail já está cadastrado.' });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await Users.create({ name: name.trim(), email: normalizedEmail, password: passwordHash, phone, birth_date });
    return response.status(201).json({ mensagem: 'Usuário cadastrado com sucesso!', usuario: { id: user.id, name: user.name, email: user.email, phone: user.phone, birth_date: user.birth_date, role: user.role, status: user.status } });
  } catch (error) {
    console.error('Erro no cadastro:', error);
    if (error.name === 'SequelizeUniqueConstraintError') return response.status(409).json({ mensagem: 'Este e-mail já está cadastrado.' });
    return response.status(500).json({ mensagem: 'Erro interno ao cadastrar usuário.' });
  }
}

async function login(request, response) {
  try {
    const { email, password } = request.body;
    if (!email || !password) return response.status(400).json({ mensagem: 'E-mail e senha são obrigatórios.' });
    const user = await Users.findOne({ where: { email: email.trim().toLowerCase() } });
    if (!user) return response.status(401).json({ mensagem: 'E-mail ou senha inválidos.' });
    if (user.status !== 'active') return response.status(403).json({ mensagem: 'Usuário inativo. Entre em contato com o suporte.' });
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) return response.status(401).json({ mensagem: 'E-mail ou senha inválidos.' });
    const token = generateToken(user);
    return response.status(200).json({ mensagem: 'Login realizado com sucesso!', token, user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
  } catch (error) {
    console.error('Erro no login:', error);
    return response.status(500).json({ mensagem: 'Erro interno ao realizar login.' });
  }
}

async function me(request, response) {
  try {
    const user = await Users.findByPk(request.user.id, { attributes: { exclude: ['password'] } });
    if (!user || user.status !== 'active') return response.status(401).json({ mensagem: 'Usuário não encontrado ou inativo.' });
    return response.status(200).json({ user });
  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    return response.status(500).json({ mensagem: 'Erro ao consultar usuário.' });
  }
}

async function forgotPassword(request, response) {
  try {
    const { email } = request.body;
    if (!email || typeof email !== 'string') return response.status(400).json({ mensagem: 'Informe um e-mail válido.' });
    const normalizedEmail = email.trim().toLowerCase();
    const user = await Users.findOne({ where: { email: normalizedEmail, status: 'active' } });
    // Resposta idêntica para e-mails cadastrados e não cadastrados evita enumeração de contas.
    if (!user) return response.status(200).json({ mensagem: 'Se o e-mail estiver cadastrado, enviaremos as instruções de recuperação.' });

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
    const frontendBase = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',')[0].trim().replace(/\/$/, '');
    const resetUrl = `${frontendBase}/reset-password?token=${rawToken}`;

    await PasswordResets.update({ used_at: new Date() }, { where: { user_id: user.id, used_at: null } });
    const reset = await PasswordResets.create({ user_id: user.id, token_hash: tokenHash, expires_at: expiresAt });
    try {
      await sendPasswordResetEmail(user, resetUrl);
    } catch (mailError) {
      await reset.destroy();
      console.error('Erro no envio de recuperação:', mailError.message);
      return response.status(503).json({ mensagem: 'O serviço de e-mail está indisponível no momento. Tente novamente mais tarde.' });
    }
    return response.status(200).json({ mensagem: 'Se o e-mail estiver cadastrado, enviaremos as instruções de recuperação.' });
  } catch (error) {
    console.error('Erro ao solicitar recuperação de senha:', error);
    return response.status(500).json({ mensagem: 'Não foi possível processar a solicitação.' });
  }
}

async function resetPassword(request, response) {
  try {
    const { token, password } = request.body;
    if (!token || !password) return response.status(400).json({ mensagem: 'Token e nova senha são obrigatórios.' });
    if (typeof password !== 'string' || password.length < 8) return response.status(400).json({ mensagem: 'A senha deve possuir pelo menos 8 caracteres.' });
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const reset = await PasswordResets.findOne({ where: { token_hash: tokenHash, used_at: null, expires_at: { [Op.gt]: new Date() } } });
    if (!reset) return response.status(400).json({ mensagem: 'Este link é inválido ou expirou. Solicite uma nova recuperação.' });
    const user = await Users.findByPk(reset.user_id);
    if (!user || user.status !== 'active') return response.status(400).json({ mensagem: 'Não foi possível redefinir a senha desta conta.' });

    const passwordHash = await bcrypt.hash(password, 12);
    await Users.update({ password: passwordHash }, { where: { id: user.id } });
    await PasswordResets.update({ used_at: new Date() }, { where: { user_id: user.id, used_at: null } });
    return response.status(200).json({ mensagem: 'Senha redefinida com sucesso. Faça login com sua nova senha.' });
  } catch (error) {
    console.error('Erro ao redefinir senha:', error);
    return response.status(500).json({ mensagem: 'Erro interno ao redefinir senha.' });
  }
}

module.exports = { register, login, me, forgotPassword, resetPassword };
