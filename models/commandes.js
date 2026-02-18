const sequilize = require("sequelize");
const sequelize = require("../util/database");
const Product = require("./product");
const Commande = sequelize.define("commande", {
  id: {
    type: sequilize.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true,
  },
});
module.exports = Commande;
