const sequilize = require("sequelize");
const sequelize = require("../util/database");
const Product = require("./product");
const Commande_item = sequelize.define("commandeItem", {
  id: {
    type: sequilize.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true,
  },
  date: {
    type: sequilize.DATE,
    allowNull: false,
  },
  total: {
    type: sequilize.FLOAT,
    allowNull: false,
  },
  quantity: {
    type: sequilize.INTEGER,
    allowNull: false,
  },
});
module.exports = Commande_item;
