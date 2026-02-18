const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const multer = require("multer");

const session = require("express-session");
const flash = require("connect-flash");

const adminRoutes = require("./routes/admin");
const shopRoutes = require("./routes/shop");
const sequelize = require("./util/database");
const Product = require("./models/product");
const User = require("./models/user");
const Cart = require("./models/cart");
const CartItem = require("./models/cart-Item");
const Commande = require("./models/commandes");
const Commande_item = require("./models/commande-item");

const app = express();
const PORT = 3001;

const fileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "images");
  },
  filename: (req, file, cb) => {
    cb(
      null,
      new Date().toISOString().replace(/:/g, "-") + "-" + file.originalname,
    );
  },
});

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === "image/png" ||
    file.mimetype === "image/jpg" ||
    file.mimetype === "image/jpeg" ||
    file.mimetype === "image/webp" ||
    file.mimetype === "image/svg+xml"
  ) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(
  multer({ storage: fileStorage, fileFilter: fileFilter }).single("image"),
);
app.use(express.static(path.join(__dirname, "public")));
app.use("/images", express.static(path.join(__dirname, "images")));

// Session and Flash
app.use(
  session({
    secret: "mon-secret-top-secret",
    resave: false,
    saveUninitialized: false,
  }),
);
app.use(flash());

app.use(async (req, res, next) => {
  try {
    const user = await User.findByPk(1);
    req.user = user;
    if (user) {
      const cart = await user.getCart();
      if (cart) {
        const products = await cart.getProducts();
        let totalItems = 0;
        products.forEach((p) => {
          totalItems += p.cartItem.quantity;
        });
        res.locals.cartItemCount = totalItems;
      } else {
        res.locals.cartItemCount = 0;
      }
    } else {
      res.locals.cartItemCount = 0;
    }
    
    // Ajout des messages flash aux variables globales des vues
    res.locals.success_msg = req.flash("success");
    res.locals.error_msg = req.flash("error");
    
    next();
  } catch (err) {
    console.error("Error fetching user/cart:", err);
    res.locals.cartItemCount = 0;
    next(err);
  }
});

// Routes
app.use("/admin", adminRoutes);
app.use(shopRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).render("404", {
    pageTitle: "Page non trouvée",
    path: "",
  });
});

// Model associations
Product.belongsTo(User, {
  constraints: true,
  onDelete: "CASCADE",
});
User.hasMany(Product, {
  foreignKey: "userId",
});

User.hasOne(Cart);
Cart.belongsTo(User);
Cart.belongsToMany(Product, { through: CartItem });
Product.belongsToMany(Cart, { through: CartItem });
Commande.belongsTo(User);
User.hasMany(Commande);
Commande.belongsToMany(Product, { through: Commande_item });
Product.belongsToMany(Commande, { through: Commande_item });

// Database sync and server start
sequelize
  .sync({ alter: true }) // Utilisez alter: true pour appliquer les changements de structure sans supprimer les données
  .then(() => {
    return User.findByPk(1);
  })
  .then((user) => {
    if (!user) {
      return User.create({
        name: "Mouhamed",
        email: "mouhamed@example.com",
      });
    }
    return user;
  })
  .then((user) => {
    console.log("Utilisateur trouvé ou créé :", user.toJSON());
    return user.getCart().then((cart) => {
      if (!cart) {
        return user.createCart();
      }
      return cart;
    });
  })
  .then(() => {
    console.log("Database synchronized");
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Erreur lors de l'initialisation :", err);
  });
