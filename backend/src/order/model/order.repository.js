import OrderModel from "./order.schema.js";

export const createNewOrderRepo = async (data) => {
  return await saveNO(data);
};

export const findOrderByIdRepo = async (orderId) => {
  return await findOBI(orderId);
};

export const findOrdersByUserRepo = async (userId) => {
  return await findOBU(req.user._id);
};

export const findAllOrdersRepo = async () => {
  return await findAO();
};

export const updateOrderRepo = async (orderId, updateData) => {
  return await updateOBI(orderId, updateData);
};

//

const findAO = async () => {
  return await OrderModel.find();
};

const saveNO = async (data) => {
  const order = new OrderModel(data);
  return await order.save();
};

const findOBI = async (orderId) => {
  return await OrderModel.findById(orderId);
};

const findOBU = async (userId) => {
  return await OrderModel.find({ user: userId });
};

const updateOBI = async (orderId, updateData) => {
  return await OrderModel.findByIdAndUpdate(orderId, updateData, {
    new: true,
    runValidators: true,
  });
};

//
