const { Op } = require("sequelize");
const Cart = require("../models/cart");
const Product = require("../models/product");

const ITEMS_PER_PAGE = 4;

exports.getIndex = (req, res) => {
  res.render("shop/index", {
    pageTitle: "Accueil",
    path: "/",
  });
};

exports.getProducts = async (req, res) => {
  try {
    const page = +req.query.page || 1;
    const search = req.query.search || "";

    const { count, rows: products } = await Product.findAndCountAll({
      where: {
        title: { [Op.like]: `%${search}%` },
      },
      offset: (page - 1) * ITEMS_PER_PAGE,
      limit: ITEMS_PER_PAGE,
      order: [["createdAt", "DESC"]],
    });

    res.render("shop/boutique", {
      pageTitle: "Boutique",
      prods: products,
      path: "/boutique",
      currentPage: page,
      hasNextPage: ITEMS_PER_PAGE * page < count,
      hasPreviousPage: page > 1,
      nextPage: page + 1,
      previousPage: page - 1,
      lastPage: Math.ceil(count / ITEMS_PER_PAGE),
      totalProducts: count,
      search: search,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading products");
  }
};

exports.getProduct = async (req, res) => {
  try {
    const prodId = req.params.productId;
    const product = await Product.findByPk(prodId);

    if (!product) {
      return res.redirect("/");
    }

    res.render("shop/product-detail", {
      product: product,
      pageTitle: product.title,
      path: "/boutique",
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading product");
  }
};

exports.getCart = async (req, res) => {
  try {
    const cart = await req.user.getCart();
    const products = await cart.getProducts({
      joinTableAttributes: ["quantity"], // Force Sequelize à inclure quantity
    });
    let totalPrice = 0;
    products.forEach((p) => {
      totalPrice += p.price * p.cartItem.quantity; // Utilisez cartItem.quantity pour le calcul
    });

    res.render("shop/cart", {
      pageTitle: "Votre Panier",
      products: products,
      path: "/panier",
      totalPrice: totalPrice,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading cart");
  }
};

exports.postCart = async (req, res) => {
  try {
    const prodId = req.body.productId;
    const cart = await req.user.getCart();
    const products = await cart.getProducts({ where: { id: prodId } });

    let newQuantity = 1;
    if (products.length > 0) {
      const product = products[0];
      newQuantity = product.cartItem.quantity + 1;
    }

    const product = await Product.findByPk(prodId);
    await cart.addProduct(product, {
      through: { quantity: newQuantity },
    });

    req.flash("success", `"${product.title}" a été ajouté au panier !`);
    res.redirect("/boutique");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error adding to cart");
  }
};

exports.postCartDeleteProduct = async (req, res) => {
  try {
    const prodId = req.body.productId;
    const cart = await req.user.getCart();
    const products = await cart.getProducts({ where: { id: prodId } });

    if (products.length > 0) {
      const product = products[0];
      await product.cartItem.destroy();
    }

    res.redirect("/panier");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error removing from cart");
  }
};

exports.getCheckout = (req, res) => {
  res.render("shop/checkout", {
    pageTitle: "Passer la commande",
    path: "/shop/checkout",
  });
};

exports.getOrders = async (req, res) => {
  try {
    const orders = await req.user.getCommandes({
      include: [{ model: Product }],
      order: [["createdAt", "DESC"]],
    });
    res.render("shop/commandes", {
      path: "/commandes",
      pageTitle: "Vos Commandes",
      orders: orders,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading orders");
  }
};

exports.postOrderDelete = async (req, res) => {
  try {
    const orderId = req.body.orderId;
    const orders = await req.user.getCommandes({ where: { id: orderId } });
    if (orders.length > 0) {
      await orders[0].destroy();
    }
    res.redirect("/commandes");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting order");
  }
};

exports.postDeleteAllOrders = async (req, res) => {
  try {
    const orders = await req.user.getCommandes();
    for (const order of orders) {
      await order.destroy();
    }
    res.redirect("/commandes");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting all orders");
  }
};

exports.postCheckout = async (req, res) => {
  try {
    const cart = await req.user.getCart();
    const products = await cart.getProducts();

    const commande = await req.user.createCommande();
    await commande.addProducts(
      products.map((product) => {
        product.commandeItem = {
          quantity: product.cartItem.quantity,
          date: new Date(),
          total: product.price * product.cartItem.quantity,
        };
        return product;
      }),
    );

    // Clear cart items instead of destroying the cart
    await cart.setProducts(null);
    res.locals.cartItemCount = 0;

    res.redirect("/commandes");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error processing checkout");
  }
};
