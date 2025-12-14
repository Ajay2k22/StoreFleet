import express from "express";
import {
  addNewProductMethod,
  deleteProductMethod,
  deleteReviewMethod,
  getAllProductsMethod,
  getAllReviewsOfAProductMethod,
  getProductDetailsMethod,
  rateProductMethod,
  updateProductMethod,
} from "../controllers/product.controller.js";
import { auth, authByUserRole } from "../../../middlewares/auth.js";

const router = express.Router();

router.route("/products").get(getAllProductsMethod);
router.route("/details/:id").get(getProductDetailsMethod);
router.route("/reviews/:id").get(getAllReviewsOfAProductMethod);

router.route("/add").post(auth, authByUserRole("admin"), addNewProductMethod);
router
  .route("/update/:id")
  .put(auth, authByUserRole("admin"), updateProductMethod);

router
  .route("/delete/:id")
  .delete(auth, authByUserRole("admin"), deleteProductMethod);

router.route("/rate/:id").put(auth, rateProductMethod);

router.route("/review/delete").delete(auth, deleteReviewMethod);

export default router;
