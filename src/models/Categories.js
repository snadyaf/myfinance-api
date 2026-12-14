const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const Categories = sequelize.define('Categories', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'users', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT' },
  name: { type: DataTypes.STRING(100), allowNull: false },
  type: { type: DataTypes.STRING(20), allowNull: false },
  color: { type: DataTypes.STRING(20), allowNull: true },
  icon: { type: DataTypes.STRING(80), allowNull: true },
  is_default: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
}, {
  tableName: 'categories',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});


module.exports = Categories;

