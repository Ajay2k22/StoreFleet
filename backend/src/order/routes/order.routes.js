import express from "express";
import {
  createNewOrderMethod,
  getSingleOrderMethod,
  myOrdersMethod,
  allPlacedOrdersMethod,
  updateOrderDetailsMethod,
} from "../controllers/order.controller.js";
import { auth } from "../../../middlewares/auth.js";

const router = express.Router();

router.route("/new").post(auth, createNewOrderMethod);

router.route("/:id").get(auth, getSingleOrderMethod);

router.route("/my/orders").get(auth, myOrdersMethod);

router.route("/orders/placed").get(auth, allPlacedOrdersMethod);

router.route("/update/:id").put(auth, updateOrderDetailsMethod);

export default router;
