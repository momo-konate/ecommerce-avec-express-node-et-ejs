const Product = require("../models/product");

exports.getAddProduct = (req, res) => {
  res.render("admin/add-product", {
    pageTitle: "Ajouter un produit",
    path: "/admin/add-product",
  });
};

exports.postAddProduct = (req, res, next) => {
  const title = req.body.title;
  const price = req.body.price;
  const image = req.file;
  const description = req.body.description;

  if (!image) {
    return res.status(422).send("Attached file is not an image.");
  }

  const imageUrl = "/" + image.path.replace(/\\/g, "/");

  req.user
    .createProduct({
      title: title,
      price: price,
      imageUrl: imageUrl,
      description: description,
    })
    .then((result) => {
      console.log("Produit ajouté !");
      res.redirect("/");
    })
    .catch((err) => {
      console.log(err);
    });
};

exports.getProducts = async (req, res) => {
  const products = await req.user.getProducts();
  res.render("admin/product-list", {
    pageTitle: "Admin - Liste des produits",
    prods: products,
    path: "/admin/produits",
  });
};

exports.getEditProduct = async (req, res) => {
  const editMode = req.query.edit;
  if (!editMode) {
    return res.redirect("/");
  }
  const prodId = req.params.productId;
  const product = await req.user
    .getProducts({ where: { id: prodId } })
    .then((products) => {
      return products[0];
    });
  if (!product) {
    return res.redirect("/");
  }
  res.render("admin/edit-product", {
    pageTitle: "Modifier le produit",
    editing: editMode,
    product: product,
    path: "/admin/edit-product",
  });
};

exports.postEditProduct = async (req, res) => {
  const { productId, title, price, description } = req.body;
  const image = req.file;

  try {
    const product = await req.user
      .getProducts({ where: { id: productId } })
      .then((products) => {
        return products[0];
      });

    product.title = title;
    product.price = price;
    if (image) {
      product.imageUrl = "/" + image.path.replace(/\\/g, "/");
    }
    product.description = description;

    await product.save();

    res.redirect("/admin/produits");
  } catch (err) {
    console.log(err);
  }
};

exports.postDeleteProduct = async (req, res) => {
  const prodId = req.params.productId;
  req.user
    .getProducts({ where: { id: prodId } })
    .then((products) => {
      const product = products[0];
      if (product) {
        return product.destroy();
      }
    })
    .then(() => {
      res.redirect("/admin/produits");
    })
    .catch((err) => {
      console.log(err);
    });
  await Product.destroy({
    where: { id: prodId },
  });
};
