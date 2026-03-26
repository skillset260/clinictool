const router = require("express").Router();
const medicationController = require("./controller.medication");
const validate = require("../../middleware/validate");
const medicationValidation = require("./validation.medication");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(medicationValidation.getAllFilter),
  medicationController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(medicationValidation.create),
  medicationController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(medicationValidation.update),
  medicationController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(medicationValidation.changeStatus),
  medicationController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(medicationValidation.get),
  medicationController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(medicationValidation.getById),
  medicationController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(medicationValidation.getByOrgId),
  medicationController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(medicationValidation.deleteDocument),
  medicationController.deleteDocument,
);

module.exports = router;
