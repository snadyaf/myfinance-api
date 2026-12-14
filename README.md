# MyFinance API

API REST do MyFinance com Node.js, Express, Sequelize, PostgreSQL e JWT.

## Requisitos
- Node.js 18+
- PostgreSQL 13+

## Instalação
1. Copie `.env.example` para `.env` e configure as credenciais do PostgreSQL e um `JWT_SECRET` forte.
2. Instale as dependências: `npm install`.
3. Inicie em desenvolvimento: `npm run dev`.

A API inicia em `http://localhost:3000`. Na primeira inicialização, o Sequelize cria as tabelas declaradas nos models e as categorias padrão.

## Segurança
Não versionar `.env`. Senhas são armazenadas com bcrypt. Endpoints privados exigem `Authorization: Bearer <token>`. O escopo dos registros é sempre limitado ao usuário autenticado.

## Rotas principais
- `/api/auth`: cadastro, login e sessão.
- `/api/users`: perfil, senha e desativação de conta.
- `/api/accounts`, `/api/categories`, `/api/transactions`.
- `/api/dashboard`, `/api/reports`.
- `/api/recurrences`, `/api/credit-cards`, `/api/purchases`, `/api/invoices`.
- `/api/transfers`, `/api/goals`, `/api/budgets`.

A recuperação de senha depende de um provedor de e-mail/transacional ainda não configurado. Não há envio automático de link nesta versão.


## Recuperação de senha por e-mail

A API envia os links de redefinição usando a API do Resend (Node.js 18+). Configure no ambiente do backend:

- `RESEND_API_KEY`: chave da API do Resend.
- `EMAIL_FROM`: remetente verificado no Resend, por exemplo `MyFinance <no-reply@seudominio.com>`.
- `FRONTEND_URL`: URL pública do frontend (também usada no CORS), sem caminho adicional.

A tabela `password_resets` é criada pelo `sequelize.sync()` já executado na inicialização. Os tokens são aleatórios, armazenados somente como hash, expiram em 30 minutos e são de uso único. Em desenvolvimento, configure um remetente/domínio autorizado no Resend para que o envio seja efetivo.
