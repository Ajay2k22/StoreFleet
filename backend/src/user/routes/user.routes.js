import express from "express";
import {
  createNewUserMethod,
  deleteUserMethod,
  forgetPasswordMethod,
  getAllUsersMethod,
  getUserDetailsMethod,
  getUserDetailsForAdminMethod,
  logoutUserMethod,
  resetUserPasswordMethod,
  updatePasswordMethod,
  updateUserProfileMethod,
  updateUserProfileAndRoleMethod,
  userLoginMethod,
} from "../controller/user.controller.js";
import { auth, authByUserRole } from "../../../middlewares/auth.js";

const router = express.Router();

router.route("/signup").post(createNewUserMethod);
router.route("/login").post(userLoginMethod);
router.route("/password/forget").post(forgetPasswordMethod);

router.route("/password/reset/:token").put(resetUserPasswordMethod);
router.route("/password/update").put(auth, updatePasswordMethod);
router.route("/profile/update").put(auth, updateUserProfileMethod);

router.route("/details").get(auth, getUserDetailsMethod);
router.route("/logout").get(auth, logoutUserMethod);

router
  .route("/admin/allusers")
  .get(auth, authByUserRole("admin"), getAllUsersMethod);
router
  .route("/admin/details/:id")
  .get(auth, authByUserRole("admin"), getUserDetailsForAdminMethod);

router
  .route("/admin/delete/:id")
  .delete(auth, authByUserRole("admin"), deleteUserMethod);

router
  .route("/admin/update/:id")
  .put(auth, authByUserRole("admin"), updateUserProfileAndRoleMethod);
export default router;
