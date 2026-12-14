const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const GoalContributions = sequelize.define('GoalContributions', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  goal_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'financial_goals', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  type: { type: DataTypes.STRING(20), allowNull: false },
  amount: { type: DataTypes.DECIMAL(15,2), allowNull: false, validate: { min: 0.01 } },
  movement_date: { type: DataTypes.DATEONLY, allowNull: false },
  description: { type: DataTypes.STRING(180), allowNull: true },
}, {
  tableName: 'goal_contributions',
  timestamps: false
});


module.exports = GoalContributions;

