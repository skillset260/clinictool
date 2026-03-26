const router = require("express").Router();
const patientController = require("./controller.patient");
const validate = require("../../middleware/validate");
const patientValidation = require("./validation.patient");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");
const { findInCache } = require("../../middleware/cacheMiddleware");

//-----------------------------------------------------

/**
 * get all patient pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  findInCache("Patient"),
  validate(patientValidation.getAllFilter),
  patientController.allFilterPagination,
);

/**
 * get all patient dues
 */
router.post(
  "/dues",
  authCheckMiddleware,
  validate(patientValidation.getAllFilter),
  patientController.getAllDues,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(patientValidation.create),
  patientController.add,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(patientValidation.get),
  patientController.get,
);

/**
 * view
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(patientValidation.getById),
  patientController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(patientValidation.getByOrgId),
  patientController.getByOrgId,
);

/**
 * payment in
 */
router.put(
  "/payment-in",
  authCheckMiddleware,
  validate(patientValidation.updatePayment),
  patientController.updatePayment,
);

/**
 * update
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(patientValidation.update),
  patientController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(patientValidation.changeStatus),
  patientController.statusChange,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(patientValidation.deleteDocument),
  patientController.deleteDocument,
);

module.exports = router;
