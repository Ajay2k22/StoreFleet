import { createNewOrderRepo } from "../model/order.repository.js";
import { ErrorHandler } from "../../../utils/errorHandler.js";
import OrderModel from "../model/order.schema.js";

//
function isODMissing(shippingInfo, orderedItems, paymentInfo) {
  return !(shippingInfo && orderedItems && paymentInfo);
}

const isUNA = (user) => user.role !== "admin";

const isIS = (validStatuses, status) => {
  return !validStatuses.includes(status);
};

const isNA = (user) => {
  return user.role !== "admin";
};

function sendNOSuccess(res, orders) {
  return res.status(201).json({
    success: true,
    message: "Order_placed_successfully",
    orders,
  });
}

const gAOWT = async () => {
  const orders2 = await OrderModel.find()
    .populate("user", "name email")
    .populate("orderedItems.product", "name images")
    .sort({ createdAt: -1 });

  const totalAmount = orders2.reduce((sum, order) => sum + order.totalPrice, 0);

  return { orders2, totalAmount };
};

const isSSTD = (newStatus, currentStatus) => {
  return newStatus === "Delivered" && currentStatus !== "Delivered";
};

const isUUValidation = (orderUserId, currentUser) => {
  const isDifferentUsers =
    orderUserId.toString() !== currentUser._id.toString();
  const isNotAdmins = currentUser.role !== "admin";

  return isDifferentUsers && isNotAdmins;
};

const getUO = async (userId) => {
  return await OrderModel.find({ user: userId })
    .populate("orderedItems.product", "name images price")
    .sort({ createdAt: -1 });
};

const getOBId = async (orderId) => {
  return await OrderModel.findById(orderId)
    .populate("user", "name email")
    .populate("orderedItems.product", "name images");
};
//

export const createNewOrderMethod = async (req, res, next) => {
  try {
    const {
      shippingInfo,
      orderedItems,
      paymentInfo,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
    } = req.body;

    if (isODMissing(shippingInfo, orderedItems, paymentInfo)) {
      return next(new ErrorHandler(400, "Provide_order_details"));
    }

    const orderDatas = {
      shippingInfo,
      orderedItems,
      paymentInfo,
      itemsPrice: itemsPrice || 0,
      taxPrice: taxPrice || 0,
      shippingPrice: shippingPrice || 0,
      totalPrice: totalPrice || 0,
      user: req.user._id,
      paidAt: Date.now(),
    };

    const orders = await createNewOrderRepo(orderDatas);

    return sendNOSuccess(res, orders);
  } catch (error) {
    return next(
      new ErrorHandler(500, "Failed to Create Order: " + error.message)
    );
  }
};

export const getSingleOrderMethod = async (req, res, next) => {
  try {
    const order1 = await getOBId(req.params.id);
    if (!order1) {
      return next(new ErrorHandler(404, "Order_not_found"));
    }
    if (isUUValidation(order1.user._id, req.user)) {
      return next(new ErrorHandler(403, "Access_denied"));
    }

    return res.status(200).json({
      success: true,
      order1,
    });
  } catch (error) {
    return next(new ErrorHandler(500, error.message));
  }
};

export const myOrdersMethod = async (req, res, next) => {
  try {
    const orders2 = await getUO(req.user._id);

    return res.status(200).json({
      success: true,
      orders2,
      totalOrders: orders2.length,
    });
  } catch (error) {
    return next(new ErrorHandler(500, error.message));
  }
};

export const allPlacedOrdersMethod = async (req, res, next) => {
  try {
    if (isUNA(req.user)) {
      return next(new ErrorHandler(403, "Access_denied"));
    }
    const { orders2, totalAmount } = await gAOWT();
    return res.status(200).json({
      success: true,
      orders2,
      totalOrders: orders2.length,
      totalAmount,
    });
  } catch (error) {
    return next(new ErrorHandler(500, error.message));
  }
};

export const updateOrderDetailsMethod = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;

    if (isNA(req.user)) {
      return next(new ErrorHandler(403, "Access_denied"));
    }

    const order1 = await OrderModel.findById(req.params.id);
    if (!order1) {
      return next(new ErrorHandler(404, "Order_not_found"));
    }

    const STATUS = ["Processing", "Shipped", "Delivered", "Cancelled"];
    if (isIS(STATUS, orderStatus)) {
      return next(new ErrorHandler(400, "Invalid_order_status"));
    }

    if (isSSTD(orderStatus, order1.orderStatus)) {
      order1.deliveredAt = Date.now();
    }

    order1.orderStatus = orderStatus;
    await order1.save();

    res.status(200).json({
      success: true,
      message: "Order_updated_successfully",
      order1,
    });
  } catch (error) {
    return next(new ErrorHandler(500, error.message));
  }
};
