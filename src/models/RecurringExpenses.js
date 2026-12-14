const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const RecurringExpenses = sequelize.define('RecurringExpenses', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  account_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'accounts', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  category_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'categories', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  description: { type: DataTypes.STRING(180), allowNull: false },
  amount: { type: DataTypes.DECIMAL(15,2), allowNull: false, validate: { min: 0.01 } },
  frequency: { type: DataTypes.STRING(20), allowNull: false },
  start_date: { type: DataTypes.DATEONLY, allowNull: false },
  end_date: { type: DataTypes.DATEONLY, allowNull: true },
  next_occurrence: { type: DataTypes.DATEONLY, allowNull: false },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
}, {
  tableName: 'recurring_expenses',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});


module.exports = RecurringExpenses;

