const router = require("express").Router();
const doctorController = require("./controller.doctor");
const validate = require("../../middleware/validate");
const doctorValidation = require("./validation.doctor");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(doctorValidation.getAllFilter),
  doctorController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(doctorValidation.create),
  doctorController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(doctorValidation.update),
  doctorController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(doctorValidation.changeStatus),
  doctorController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(doctorValidation.get),
  doctorController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(doctorValidation.getById),
  doctorController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(doctorValidation.getByOrgId),
  doctorController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(doctorValidation.deleteDocument),
  doctorController.deleteDocument,
);

module.exports = router;
