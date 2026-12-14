const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const Invoices = sequelize.define('Invoices', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  credit_card_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'credit_cards', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  reference_month: { type: DataTypes.INTEGER, allowNull: false },
  reference_year: { type: DataTypes.INTEGER, allowNull: false },
  closing_date: { type: DataTypes.DATEONLY, allowNull: false },
  due_date: { type: DataTypes.DATEONLY, allowNull: false },
  total_amount: { type: DataTypes.DECIMAL(15,2), allowNull: false, validate: { min: 0.01 } },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
  paid_at: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'invoices',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [{ unique: true, fields: ['credit_card_id', 'reference_month', 'reference_year'] }]
});


module.exports = Invoices;

