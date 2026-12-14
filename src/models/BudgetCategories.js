const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const BudgetCategories = sequelize.define('BudgetCategories', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  budget_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'budgets', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  category_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'categories', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  limit_amount: { type: DataTypes.DECIMAL(15,2), allowNull: false, validate: { min: 0.01 } },
}, {
  tableName: 'budget_categories',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [{ unique: true, fields: ['budget_id', 'category_id'] }]
});


module.exports = BudgetCategories;

