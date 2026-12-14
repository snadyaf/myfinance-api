const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const FinancialMovements = sequelize.define('FinancialMovements', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  account_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'accounts', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  transaction_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'transactions', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  transfer_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'transfers', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  type: { type: DataTypes.STRING(20), allowNull: false },
  amount: { type: DataTypes.DECIMAL(15,2), allowNull: false, validate: { min: 0.01 } },
  movement_date: { type: DataTypes.DATEONLY, allowNull: false },
  description: { type: DataTypes.STRING(180), allowNull: false },
}, {
  tableName: 'financial_movements',
  timestamps: false,
  indexes: [{ fields: ['user_id', 'movement_date'] }, { fields: ['account_id', 'movement_date'] }, { fields: ['transaction_id'] }, { fields: ['transfer_id'] }]
});


module.exports = FinancialMovements;

