const sequelize = require("../util/database");
const Product = require("./product");

const Cart = sequelize.define("cart", {
  id: {
    type: sequelize.Sequelize.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true,
  },
});

module.exports = Cart;
