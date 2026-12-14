const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const Transactions = sequelize.define('Transactions', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  account_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'accounts', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  category_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'categories', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  type: { type: DataTypes.STRING(20), allowNull: false, validate: { isIn: [['income', 'expense']] } },
  description: { type: DataTypes.STRING(180), allowNull: false },
  amount: { type: DataTypes.DECIMAL(15,2), allowNull: false, validate: { min: 0.01 } },
  competence_date: { type: DataTypes.DATEONLY, allowNull: false },
  due_date: { type: DataTypes.DATEONLY, allowNull: true },
  payment_date: { type: DataTypes.DATEONLY, allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
  notes: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'transactions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [{ fields: ['user_id', 'competence_date'] }, { fields: ['user_id', 'status'] }, { fields: ['account_id'] }, { fields: ['category_id'] }]
});


module.exports = Transactions;

