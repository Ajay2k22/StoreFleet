// Please don't change the pre-written code
// Import the necessary modules here

import { ErrorHandler } from "../../../utils/errorHandler.js";
import {
  addNewProductRepo,
  deleProductRepo,
  findProductRepo,
  getAllProductsRepo,
  getProductDetailsRepo,
  getTotalCountsOfProduct,
  updateProductRepo,
} from "../model/product.repository.js";
import ProductModel from "../model/product.schema.js";

export const addNewProductMethod = async (req, res, next) => {
  try {
    const newProduct = await addNewProductRepo({
      ...req.body,
      createdBy: req.user._id,
    });
    if (newProduct) {
      res.status(201).json({ success: true, newProduct });
    } else {
      return next(new ErrorHandler(400, "Some_error_occurred!"));
    }
  } catch (e) {
    return next(new ErrorHandler(400, e));
  }
};

export const getAllProductsMethod = async (req, res, next) => {
  try {
    const { keyword, category, page = 1, limit = 10, ...filters } = req.query;

    let query = {};
    if (keyword) {
      query.$or = [
        { name: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ];
    }

    if (category) {
      query.category = category;
    }

    if (hasPF(filters)) {
      query.price = {};

      if (filters.price.gte) {
        query.price.$gte = parseFloat(filters.price.gte);
      }
      if (filters.price.lte) {
        query.price.$lte = parseFloat(filters.price.lte);
      }
    }

    if (hasRF(filters)) {
      query.rating = {};

      if (filters.rating.gte) {
        query.rating.$gte = parseFloat(filters.rating.gte);
      }
      if (filters.rating.lte) {
        query.rating.$lte = parseFloat(filters.rating.lte);
      }
    }

    const currentPage = parseInt(page);
    const productsPerPage = parseInt(limit);
    const skip = (currentPage - 1) * productsPerPage;

    const products = await ProductModel.find(query)
      .skip(skip)
      .limit(productsPerPage)
      .populate("createdBy", "name email");

    const totalProducts = await ProductModel.countDocuments(query);
    const totalPages = Math.ceil(totalProducts / productsPerPage);

    res.status(200).json({
      success: true,
      products,
      pagination: {
        currentPage,
        totalPages,
        totalProducts,
        productsPerPage,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
      },
    });
  } catch (e) {
    return next(new ErrorHandler(500, e.message));
  }
};

export const updateProductMethod = async (req, res, next) => {
  try {
    const productUpdated = await updateProductRepo(req.params.id, req.body);
    if (productUpdated) {
      res.status(200).json({ success: true, productUpdated });
    } else {
      return next(new ErrorHandler(400, "Product_not_found"));
    }
  } catch (e) {
    return next(new ErrorHandler(400, e));
  }
};

export const deleteProductMethod = async (req, res, next) => {
  try {
    const productDeleted = await deleProductRepo(req.params.id);
    if (productDeleted) {
      res.status(200).json({ success: true, productDeleted });
    } else {
      return next(new ErrorHandler(400, "Product_not_found"));
    }
  } catch (e) {
    return next(new ErrorHandler(400, e));
  }
};

export const getProductDetailsMethod = async (req, res, next) => {
  try {
    const detailsProduct = await getProductDetailsRepo(req.params.id);
    if (detailsProduct) {
      res.status(200).json({ success: true, detailsProduct });
    } else {
      return next(new ErrorHandler(400, "Product_not_found"));
    }
  } catch (e) {
    return next(new ErrorHandler(400, e));
  }
};

export const rateProductMethod = async (req, res, next) => {
  try {
    const productId = req.params.id;
    const { rating, comment } = req.body;
    const user = req.user._id;
    const name = req.user.name;
    const review = {
      user,
      name,
      rating: Number(rating),
      comment,
    };
    if (!rating) {
      return next(new ErrorHandler(400, "Rating_can't_be_empty"));
    }
    const product = await findProductRepo(productId);
    if (!product) {
      return next(new ErrorHandler(400, "Product_not_found"));
    }
    const findRevieweIndex = product.reviews.findIndex((rev) => {
      return rev.user.toString() === user.toString();
    });
    if (findRevieweIndex >= 0) {
      product.reviews.splice(findRevieweIndex, 1, review);
    } else {
      product.reviews.push(review);
    }
    let avgRating = 0;
    product.reviews.forEach((rev) => {
      avgRating += rev.rating;
    });
    const updatedRatingOfProduct = avgRating / product.reviews.length;
    product.rating = updatedRatingOfProduct;
    await product.save({ validateBeforeSave: false });
    res.status(201).json({
      success: true,
      msg: "Thanks_for_rating_the_product...",
      product,
    });
  } catch (e) {
    return next(new ErrorHandler(500, e));
  }
};

export const getAllReviewsOfAProductMethod = async (req, res, next) => {
  try {
    const productReview = await findProductRepo(req.params.id);
    if (isPRM(productReview)) {
      return next(new ErrorHandler(400, "Product_not_found"));
    }
    res.status(200).json({ success: true, reviews: productReview.reviews });
  } catch (error) {
    return next(new ErrorHandler(400, error));
  }
};

export const deleteReviewMethod = async (req, res, next) => {
  try {
    const { productId, reviewId } = req.query;
    if (isMPOR(productId, reviewId)) {
      return next(new ErrorHandler(400, "Please_provide_productId_reviewId"));
    }
    const product = await findProductRepo(productId);
    if (isPM(product)) {
      return next(new ErrorHandler(400, "Product_not_found"));
    }
    const reviews = product.reviews;

    const isReviewExistIndex = reviews.findIndex((rev) => {
      return rev._id.toString() === reviewId.toString();
    });
    if (isRNE(isReviewExistIndex)) {
      return next(new ErrorHandler(400, "Review_doesn't_exist"));
    }

    const reviewToBeDeleted = reviews[isReviewExistIndex];
    reviews.splice(isReviewExistIndex, 1);

    await product.save({ validateBeforeSave: false });
    res.status(200).json({
      success: true,
      msg: "Review_deleted_successfully",
      deletedReview: reviewToBeDeleted,
      product,
    });
  } catch (e) {
    return next(new ErrorHandler(500, e));
  }
};

//
const isMPOR = (productId, reviewId) => {
  return !productId || !reviewId;
};

const isRNE = (index) => index < 0;

const isPM = (product) => !product;
const isPRM = (productReview) => !productReview;
const hasPF = (filters) => {
  return filters && filters.price && (filters.price.gte || filters.price.lte);
};
const hasRF = (filters) => {
  return (
    filters && filters.rating && (filters.rating.gte || filters.rating.lte)
  );
};

//
