const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const CreditCards = sequelize.define('CreditCards', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  account_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'accounts', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  name: { type: DataTypes.STRING(120), allowNull: false },
  institution: { type: DataTypes.STRING(120), allowNull: true },
  credit_limit: { type: DataTypes.DECIMAL(15,2), allowNull: false, validate: { min: 0.01 } },
  closing_day: { type: DataTypes.INTEGER, allowNull: false },
  due_day: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
}, {
  tableName: 'credit_cards',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});


module.exports = CreditCards;

