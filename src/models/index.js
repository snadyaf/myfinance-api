const sequelize = require('../config/database');

const Users = require('./Users');

const Accounts = require('./Accounts');

const Categories = require('./Categories');

const Transactions = require('./Transactions');

const FinancialMovements = require('./FinancialMovements');

const RecurringExpenses = require('./RecurringExpenses');

const CreditCards = require('./CreditCards');

const Purchases = require('./Purchases');

const Invoices = require('./Invoices');

const Installments = require('./Installments');

const Transfers = require('./Transfers');

const FinancialGoals = require('./FinancialGoals');

const GoalContributions = require('./GoalContributions');

const Budgets = require('./Budgets');

const BudgetCategories = require('./BudgetCategories');

const PasswordResets = require('./PasswordResets');


Users.hasMany(Accounts, { foreignKey: 'user_id', as: 'accounts' });
 Accounts.belongsTo(Users, { foreignKey: 'user_id', as: 'user' });

Users.hasMany(Categories, { foreignKey: 'user_id', as: 'categories' });
 Categories.belongsTo(Users, { foreignKey: 'user_id', as: 'user' });

Users.hasMany(Transactions, { foreignKey: 'user_id', as: 'transactions' });
 Transactions.belongsTo(Users, { foreignKey: 'user_id', as: 'user' });

Accounts.hasMany(Transactions, { foreignKey: 'account_id', as: 'transactions' });
 Transactions.belongsTo(Accounts, { foreignKey: 'account_id', as: 'account' });

Categories.hasMany(Transactions, { foreignKey: 'category_id', as: 'transactions' });
 Transactions.belongsTo(Categories, { foreignKey: 'category_id', as: 'category' });

Users.hasMany(FinancialMovements, { foreignKey: 'user_id' });
 FinancialMovements.belongsTo(Users, { foreignKey: 'user_id' });

Accounts.hasMany(FinancialMovements, { foreignKey: 'account_id', as: 'movements' });
 FinancialMovements.belongsTo(Accounts, { foreignKey: 'account_id', as: 'account' });

Transactions.hasMany(FinancialMovements, { foreignKey: 'transaction_id', as: 'movements' });
 FinancialMovements.belongsTo(Transactions, { foreignKey: 'transaction_id', as: 'transaction' });

Users.hasMany(RecurringExpenses, { foreignKey: 'user_id' });
 RecurringExpenses.belongsTo(Users, { foreignKey: 'user_id' });

Users.hasMany(CreditCards, { foreignKey: 'user_id' });
 CreditCards.belongsTo(Users, { foreignKey: 'user_id' });

Accounts.hasMany(CreditCards, { foreignKey: 'account_id', as: 'creditCards' });
 CreditCards.belongsTo(Accounts, { foreignKey: 'account_id', as: 'account' });

CreditCards.hasMany(Purchases, { foreignKey: 'credit_card_id', as: 'purchases' });
 Purchases.belongsTo(CreditCards, { foreignKey: 'credit_card_id', as: 'creditCard' });

Users.hasMany(Purchases, { foreignKey: 'user_id' });
 Purchases.belongsTo(Users, { foreignKey: 'user_id' });

CreditCards.hasMany(Invoices, { foreignKey: 'credit_card_id', as: 'invoices' });
 Invoices.belongsTo(CreditCards, { foreignKey: 'credit_card_id', as: 'creditCard' });

Purchases.hasMany(Installments, { foreignKey: 'purchase_id', as: 'installments' });
 Installments.belongsTo(Purchases, { foreignKey: 'purchase_id', as: 'purchase' });

Invoices.hasMany(Installments, { foreignKey: 'invoice_id', as: 'installments' });
 Installments.belongsTo(Invoices, { foreignKey: 'invoice_id', as: 'invoice' });

Users.hasMany(Transfers, { foreignKey: 'user_id' });
 Transfers.belongsTo(Users, { foreignKey: 'user_id' });

Accounts.hasMany(Transfers, { foreignKey: 'source_account_id', as: 'outgoingTransfers' });
 Accounts.hasMany(Transfers, { foreignKey: 'destination_account_id', as: 'incomingTransfers' });

Users.hasMany(FinancialGoals, { foreignKey: 'user_id' });
 FinancialGoals.belongsTo(Users, { foreignKey: 'user_id' });

FinancialGoals.hasMany(GoalContributions, { foreignKey: 'goal_id', as: 'contributions' });
 GoalContributions.belongsTo(FinancialGoals, { foreignKey: 'goal_id', as: 'goal' });

Users.hasMany(Budgets, { foreignKey: 'user_id' });
 Budgets.belongsTo(Users, { foreignKey: 'user_id' });

Budgets.hasMany(BudgetCategories, { foreignKey: 'budget_id', as: 'categories' });
 BudgetCategories.belongsTo(Budgets, { foreignKey: 'budget_id', as: 'budget' });

Categories.hasMany(BudgetCategories, { foreignKey: 'category_id' });
 BudgetCategories.belongsTo(Categories, { foreignKey: 'category_id', as: 'category' });

Users.hasMany(PasswordResets, { foreignKey: 'user_id' });
 PasswordResets.belongsTo(Users, { foreignKey: 'user_id' });

module.exports = { sequelize, Users, Accounts, Categories, Transactions, FinancialMovements, RecurringExpenses, CreditCards, Purchases, Invoices, Installments, Transfers, FinancialGoals, GoalContributions, Budgets, BudgetCategories, PasswordResets };

