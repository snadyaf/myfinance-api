const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const Installments = sequelize.define('Installments', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  purchase_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'purchases', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  invoice_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'invoices', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  installment_number: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.DECIMAL(15,2), allowNull: false, validate: { min: 0.01 } },
  due_date: { type: DataTypes.DATEONLY, allowNull: false },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
}, {
  tableName: 'installments',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [{ unique: true, fields: ['purchase_id', 'installment_number'] }, { fields: ['invoice_id'] }]
});


module.exports = Installments;

