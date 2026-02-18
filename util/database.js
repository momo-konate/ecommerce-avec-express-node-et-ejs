const sequilize = require("sequelize");
const sequelize = new sequilize("boutique", "root", "", {
  dialect: "mysql",
  host: "localhost",
});
module.exports = sequelize;
