const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Data = sequelize.define('Data', {
  category: {
    type: DataTypes.STRING,
    allowNull: false
  },
  value: {
    type: DataTypes.FLOAT,
    allowNull: false
  }
});

module.exports = Data;