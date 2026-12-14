const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const Purchases = sequelize.define('Purchases', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  credit_card_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'credit_cards', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  description: { type: DataTypes.STRING(180), allowNull: false },
  total_amount: { type: DataTypes.DECIMAL(15,2), allowNull: false, validate: { min: 0.01 } },
  purchase_date: { type: DataTypes.DATEONLY, allowNull: false },
  installments_count: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
}, {
  tableName: 'purchases',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});


module.exports = Purchases;

