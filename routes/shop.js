const express = require("express");
const router = express.Router();
const shopController = require("../controllers/shop");

router.get("/", shopController.getIndex);
router.get("/boutique", shopController.getProducts);
router.get("/produits/:productId", shopController.getProduct);
router.get("/panier", shopController.getCart);
router.post("/ajouter-au-panier", shopController.postCart);
router.post("/panier-supprimer-produit", shopController.postCartDeleteProduct);
router.get("/checkout", shopController.getCheckout);
router.post("/checkout", shopController.postCheckout);
router.get("/commandes", shopController.getOrders);

router.post("/commande-supprimer", shopController.postOrderDelete);
router.post("/tout-supprimer-commandes", shopController.postDeleteAllOrders);

module.exports = router;
