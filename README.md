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
