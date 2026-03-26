const router = require("express").Router();
const diagnosisController = require("./controller.diagnosis");
const validate = require("../../middleware/validate");
const diagnosisValidation = require("./validation.diagnosis");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(diagnosisValidation.getAllFilter),
  diagnosisController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(diagnosisValidation.create),
  diagnosisController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(diagnosisValidation.update),
  diagnosisController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(diagnosisValidation.changeStatus),
  diagnosisController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(diagnosisValidation.get),
  diagnosisController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(diagnosisValidation.getById),
  diagnosisController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(diagnosisValidation.getByOrgId),
  diagnosisController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(diagnosisValidation.deleteDocument),
  diagnosisController.deleteDocument,
);

module.exports = router;
