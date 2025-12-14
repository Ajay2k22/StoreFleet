import ProductModel from "./product.schema.js";

export const addNewProductRepo = async (product) => {
  return await saveNP(product);
};

export const getAllProductsRepo = async () => {
  return await findAP();
};

export const updateProductRepo = async (_id, updatedData) => {
  return await updatePBI(_id, updatedData);
};

export const deleProductRepo = async (_id) => {
  return await deletePBI(_id);
};

export const getProductDetailsRepo = async (_id) => {
  return await findPBI(_id);
};

export const getTotalCountsOfProduct = async () => {
  return await countAP();
};

export const findProductRepo = async (productId) => {
  return await getPBI(productId);
};

//
const saveNP = async (productData) => {
  const product = new ProductModel(productData);
  return await product.save();
};

const findAP = async () => {
  return await ProductModel.find({});
};

const updatePBI = async (productId, updatedData) => {
  return await ProductModel.findByIdAndUpdate(productId, updatedData, {
    new: true,
    runValidators: true,
    useFindAndModify: true,
  });
};

const deletePBI = async (productId) => {
  return await ProductModel.findByIdAndDelete(productId);
};

const findPBI = async (productId) => {
  return await ProductModel.findById(productId);
};

const countAP = async () => {
  return await ProductModel.countDocuments();
};

const getPBI = async (productId) => {
  return await ProductModel.findById(productId);
};

//
