const router = require("express").Router();
const adminController = require("./controller.admin");
const validate = require("../../middleware/validate");
const adminValidation = require("./validation.admin");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");
const { userEnum } = require("../../../utils/enumUtils");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(adminValidation.getAllFilter),
  adminController.allFilterPagination,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(adminValidation.get),
  adminController.get,
);

/**
 * create new document
 */
router.post(
  "/signup",
  authCheckMiddleware,
  validate(adminValidation.create),
  adminController.add,
);

/**
 * login user
 */
router.post(
  "/login",
  validate(adminValidation.loginValid),
  (req, res, next) => {
    req.expectedRole = userEnum.admin;
    next();
  },
  adminController.login,
);

/**
 * login super admin
 */
router.post(
  "/login/super-admin",
  validate(adminValidation.loginValid),
  (req, res, next) => {
    req.expectedRole = userEnum.superAdmin;
    next();
  },
  adminController.login,
);

/**
 * refresh
 */
router.post(
  "/refresh",
  // accessModuleCheck,
  validate(adminValidation.refreshTokenValid),
  adminController.refreshToken,
);

/**
 * change password
 */
router.put(
  "/change-password",
  authCheckMiddleware,
  validate(adminValidation.changePasswordValid),
  adminController.changePassword,
);

/**
 * change password
 */
router.put(
  "/reset-password/:id",
  authCheckMiddleware,
  validate(adminValidation.resetPasswordValid),
  adminController.resetPassword,
);

/**
 * update document
 */
router.put(
  "/update/:id",
  authCheckMiddleware,
  validate(adminValidation.update),
  adminController.update,
);

/**
 * profile update document
 */
router.put(
  "/profile-update",
  authCheckMiddleware,
  validate(adminValidation.updateProfile),
  adminController.updateProfile,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(adminValidation.changeStatus),
  adminController.statusChange,
);

/**
 * logout
 */
router.post("/logout", authCheckMiddleware, adminController.logout);

/**
 * get profile document
 */
router.get("/profile", authCheckMiddleware, adminController.getProfileById);

/**
 * get allowed clinic document
 */
router.get(
  "/allowed-clinics",
  authCheckMiddleware,
  adminController.getAllowedClinicsList,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(adminValidation.getById),
  adminController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(adminValidation.getByOrgId),
  adminController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(adminValidation.deleteDocument),
  adminController.deleteDocument,
);

module.exports = router;
