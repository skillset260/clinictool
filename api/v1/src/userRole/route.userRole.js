const router = require("express").Router();
const userRoleController = require("./controller.userRole");
const validate = require("../../middleware/validate");
const userRoleValidation = require("./validation.userRole");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(userRoleValidation.create),
  userRoleController.add,
);
/**
 * get all pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(userRoleValidation.getAllFilter),
  userRoleController.allFilterPagination,
);
/**
 * get document
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(userRoleValidation.get),
  userRoleController.get,
);
/**
 * get by id
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(userRoleValidation.getById),
  userRoleController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(userRoleValidation.getByOrgId),
  userRoleController.getByOrgId,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(userRoleValidation.update),
  userRoleController.update,
);
/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(userRoleValidation.deleteDocument),
  userRoleController.deleteDocument,
);

module.exports = router;
