const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const Transfers = sequelize.define('Transfers', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  source_account_id: { type: DataTypes.INTEGER, allowNull: false },
  destination_account_id: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.DECIMAL(15,2), allowNull: false, validate: { min: 0.01 } },
  transfer_date: { type: DataTypes.DATEONLY, allowNull: false },
  description: { type: DataTypes.STRING(180), allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
}, {
  tableName: 'transfers',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});


module.exports = Transfers;

