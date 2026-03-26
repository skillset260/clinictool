const router = require("express").Router();
const vitalsController = require("./controller.vitals");
const validate = require("../../middleware/validate");
const vitalsValidation = require("./validation.vitals");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(vitalsValidation.getAllFilter),
  vitalsController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(vitalsValidation.create),
  vitalsController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(vitalsValidation.update),
  vitalsController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(vitalsValidation.changeStatus),
  vitalsController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(vitalsValidation.get),
  vitalsController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(vitalsValidation.getById),
  vitalsController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(vitalsValidation.getByOrgId),
  vitalsController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(vitalsValidation.deleteDocument),
  vitalsController.deleteDocument,
);

module.exports = router;
