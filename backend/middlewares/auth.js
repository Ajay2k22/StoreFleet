import jwt from "jsonwebtoken";
import { ErrorHandler } from "../utils/errorHandler.js";
import UserModel from "../src/user/models/user.schema.js";

export const auth = async (req, res, next) => {
  const { token } = req.cookies;
  if (!token) {
    return next(new ErrorHandler(401, "logi_to_access_this_route!"));
  }
  const decodedData = await jwt.verify(token, process.env.J_secret);
  req.user = await UserModel.findById(decodedData.id);
  next();
};

export const authByUserRole = (...roles) => {
  return async (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(
          403,
          `Role: ${req.user.role} is_not_allowed_to_access_this_resource`
        )
      );
    }
    next();
  };
};
