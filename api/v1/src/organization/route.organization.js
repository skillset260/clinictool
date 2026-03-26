const router = require("express").Router();
const organizationController = require("./controller.organization");
const validate = require("../../middleware/validate");
const organizationValidation = require("./validation.organization");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(organizationValidation.getAllFilter),
  organizationController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(organizationValidation.create),
  organizationController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(organizationValidation.update),
  organizationController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(organizationValidation.changeStatus),
  organizationController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(organizationValidation.get),
  organizationController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(organizationValidation.getById),
  organizationController.getById,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(organizationValidation.deleteDocument),
  organizationController.deleteDocument,
);

module.exports = router;
