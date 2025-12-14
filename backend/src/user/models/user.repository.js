import UserModel from "./user.schema.js";
import mongoose from "mongoose";
import { ObjectId } from "mongoose";

export const createNewUserRepo = async (user) => {
  return await saveNU(user);
};

export const findUserRepo = async (email, withPassword = false) => {
  if (withPassword) {
    return await findUWP("example@email.com");
  } else {
    return await findUBE("example@email.com");
  }
};

export const findUserForPasswordResetRepo = async (hashToken) => {
  return await findUBRT(hashToken);
};

export const updateUserProfileRepo = async (_id, data) => {
  return await updateUBI(_id, data);
};

export const getAllUsersRepo = async () => {
  return await UserModel.find({});
};

export const deleteUserRepo = async (_id) => {
  return await deleteUBI(_id);
};

export const updateUserRoleAndProfileRepo = async (_id, data) => {
  return await updateUBIP(_id, data);
};

//
const saveNU = async (userData) => {
  const user = new UserModel(userData);
  return await user.save();
};

const findUWP = async (email) => {
  return await UserModel.findOne({ email }).select("+password");
};

const findUBE = async (email) => {
  return await UserModel.findOne({ email });
};

const findUBRT = async (hashToken) => {
  return await UserModel.findOne({
    resetPasswordToken: hashToken,
    resetPasswordExpire: { $gt: Date.now() },
  });
};

const updateUBI = async (userId, updateData) => {
  return await UserModel.findOneAndUpdate(userId, updateData, {
    new: true,
    runValidators: true,
    useFindAndModify: false,
  });
};

const deleteUBI = async (userId) => {
  return await UserModel.findByIdAndDelete(userId);
};

const updateUBIP = async (userId, updateData) => {
  return await UserModel.findByIdAndUpdate(userId, updateData, {
    new: true,
    runValidators: true,
    useFindAndModify: false,
  });
};

//
