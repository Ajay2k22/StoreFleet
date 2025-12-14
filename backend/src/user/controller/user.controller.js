// Please don't change the pre-written code
// Import the necessary modules here

import { sendPasswordResetEmail } from "../../../utils/emails/passwordReset.js";
import { sendWelcomeEmail } from "../../../utils/emails/welcomeMail.js";
import { ErrorHandler } from "../../../utils/errorHandler.js";
import { sendToken } from "../../../utils/sendToken.js";
import {
  createNewUserRepo,
  deleteUserRepo,
  findUserForPasswordResetRepo,
  findUserRepo,
  getAllUsersRepo,
  updateUserProfileRepo,
  updateUserRoleAndProfileRepo,
} from "../models/user.repository.js";
import crypto from "crypto";

export const createNewUserMethod = async (req, res, next) => {
  try {
    const newUser = await createNewUserRepo(req.body);
    await sendToken(newUser, res, 200);
    await sendWelcomeEmail(newUser);
  } catch (ex) {
    return next(new ErrorHandler(400, ex));
  }
};

export const userLoginMethod = async (req, res, next) => {
  try {
    const email = req.body.email;
    const password = req.body.password;
    if (!email || !password) {
      return next(new ErrorHandler(400, "Invalid_credentials"));
    }
    const user = await findUserRepo({ email }, true);
    if (!user) {
      return next(new ErrorHandler(401, "User_not_found"));
    }
    const isCorrectPassword = await user.comparePassword(password);
    if (!isCorrectPassword) {
      return next(new ErrorHandler(401, "Invalid_credentials"));
    }
    await sendToken(user, res, 200);
  } catch (ex) {
    return next(new ErrorHandler(400, ex));
  }
};

export const logoutUserMethod = async (req, res, next) => {
  res
    .status(200)
    .cookie("token", null, {
      expires: new Date(Date.now()),
      httpOnly: true,
    })
    .json({ success: true, message: "Logout_successfull" });
};

export const forgetPasswordMethod = async (req, res, next) => {
  try {
    const email = req.body.email;
    if (!email) {
      return next(new ErrorHandler(400, "Invalid_email"));
    }

    const user = await findUserRepo({ email });
    if (!user) {
      return next(new ErrorHandler(404, "User_not_found"));
    }

    const resetToken = await user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const resetPasswordURL = `${req.protocol}://${req.get(
      "host"
    )}/api/storefleet/user/password/reset/${resetToken}`;

    try {
      await sendPasswordResetEmail(user, resetPasswordURL);
      res.status(200).json({
        success: true,
        message: `Password_reset_email_sent_to ${user.email} successfully...`,
      });
    } catch (ex) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      return next(new ErrorHandler(500, "Failed_to_send_email."));
    }
  } catch (ex) {
    return next(new ErrorHandler(500, ex.message));
  }
};

export const resetUserPasswordMethod = async (req, res, next) => {
  try {
    const { password, confirmPassword } = req.body;

    const token = req.params.token;

    if (isPFM(password, confirmPassword)) {
      return next(new ErrorHandler(400, "Please_provide_creds"));
    }

    if (isPV(password, confirmPassword)) {
      return next(new ErrorHandler(400, "Invalid_creds"));
    }

    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await findUserForPasswordResetRepo(resetPasswordToken);
    if (!user) {
      return next(new ErrorHandler(400, "Reset_token_is_invalid"));
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    await sendToken(user, res, 200);
  } catch (error) {
    return next(new ErrorHandler(500, error.message));
  }
};

export const getUserDetailsMethod = async (req, res, next) => {
  try {
    const userDetails = await findUserRepo({ _id: req.user._id });
    res.status(200).json({ success: true, userDetails });
  } catch (error) {
    return next(new ErrorHandler(500, error));
  }
};

export const updatePasswordMethod = async (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  try {
    if (isM(currentPassword)) {
      return next(new ErrorHandler(401, "Pls_enter_Password"));
    }

    const user = await findUserRepo({ _id: req.user._id }, true);
    const passwordMatch = await user.comparePassword(currentPassword);
    if (isPM(passwordMatch)) {
      return next(new ErrorHandler(401, "Incorrect_password"));
    }

    if (isINP(newPassword, confirmPassword)) {
      return next(new ErrorHandler(401, "Mismatch_password"));
    }

    user.password = newPassword;
    await user.save();
    await sendToken(user, res, 200);
  } catch (error) {
    return next(new ErrorHandler(400, error));
  }
};

export const updateUserProfileMethod = async (req, res, next) => {
  const { name, email } = req.body;
  try {
    const updatedUserDetails = await updateUserProfileRepo(req.user._id, {
      name,
      email,
    });
    res.status(201).json({ success: true, updatedUserDetails });
  } catch (error) {
    return next(new ErrorHandler(400, error));
  }
};

export const getAllUsersMethod = async (req, res, next) => {
  try {
    const allUsersDetails = await getAllUsersRepo();
    res.status(200).json({ success: true, allUsersDetails });
  } catch (error) {
    return next(new ErrorHandler(500, error));
  }
};

export const getUserDetailsForAdminMethod = async (req, res, next) => {
  try {
    const userDetailsforAdmin = await findUserRepo({ _id: req.params.id });
    if (isRM(userDetailsforAdmin)) {
      return res.status(400).json({ success: false, msg: "No_user_found" });
    }
    res.status(200).json({ success: true, userDetailsforAdmin });
  } catch (error) {
    return next(new ErrorHandler(500, error));
  }
};

export const deleteUserMethod = async (req, res, next) => {
  try {
    const deletedUserProfile = await deleteUserRepo(req.params.id);
    if (isD(deletedUserProfile)) {
      return res.status(400).json({ success: false, msg: "No_user_found" });
    }

    res.status(200).json({
      success: true,
      msg: "User_deleted_successfully",
      deletedUserProfile,
    });
  } catch (error) {
    return next(new ErrorHandler(400, error));
  }
};

export const updateUserProfileAndRoleMethod = async (req, res, next) => {
  try {
    const { name, email, role } = req.body;
    const updatedUserProfile = await updateUserRoleAndProfileRepo(
      req.params.id,
      {
        name,
        email,
        role,
      }
    );

    if (isNF(updatedUserProfile)) {
      return next(new ErrorHandler(404, "User_not_found"));
    }

    res.status(200).json({
      success: true,
      message: "User_role_and_profile_updated",
      user: updatedUserProfile,
    });
  } catch (error) {
    return next(new ErrorHandler(500, error.message));
  }
};

//
const isNF = (item) => !item;
const isRM = (item) => !item;
const isD = (item) => !item;
const isM = (value) => !value;
const isPM = (match) => !match;
const isINP = (newPassword, confirmPassword) => {
  return !newPassword || newPassword !== confirmPassword;
};
const isPFM = (password, confirmPassword) => {
  return !password || !confirmPassword;
};
const isPV = (password, confirmPassword) => {
  return password !== confirmPassword;
};

//
