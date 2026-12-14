
const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const Accounts = sequelize.define('Accounts', {

    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },

    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
    },

    name: {
        type: DataTypes.STRING(150),
        allowNull: false
    },

    type: {
        type: DataTypes.STRING(30),
        allowNull: false,
        validate: {
            isIn: [[
                'checking',
                'savings',
                'cash',
                'digital_wallet',
                'wallet',
                'digital',
                'investment',
                'other'
            ]]
        }
    },

    institution: {
        type: DataTypes.STRING(150),
        allowNull: true
    },

    initial_balance: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00
    },

    status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'active',
        validate: {
            isIn: [['active', 'inactive']]
        }
    }

}, {
    tableName: 'accounts',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  indexes: [{ fields: ['user_id', 'status'] }]
});


module.exports = Accounts;

