const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');


const Users = sequelize.define('Users', {

    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },

    name: {
        type: DataTypes.STRING(150),
        allowNull: false
    },

    email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },

    password: {
        type: DataTypes.STRING(255),
        allowNull: false
    },

    phone: {
        type: DataTypes.STRING(20),
        allowNull: true
    },

    birth_date: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },

    role: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'user'
    },

    status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'active'
    }

}, {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});


module.exports = Users;