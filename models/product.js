const sequelize = require("sequelize");
const sequelizeInstance = require("../util/database");

const Product = sequelizeInstance.define("product", {
  id: {
    type: sequelize.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true,
  },
  title: sequelize.STRING,
  price: {
    type: sequelize.INTEGER,
    allowNull: false,
  },
  description: sequelize.STRING,
  imageUrl: sequelize.STRING,
});
module.exports = Product;
