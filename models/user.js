const sequelize = require("sequelize");
const sequelizeInstance = require("../util/database");

const User = sequelizeInstance.define("user", {
  id: {
    type: sequelize.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true,
  },
  name: sequelize.STRING,
  email: {
    type: sequelize.STRING,
    allowNull: false,
  },
});

module.exports = User;
