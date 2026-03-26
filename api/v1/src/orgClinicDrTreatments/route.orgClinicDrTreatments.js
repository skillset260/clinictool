const router = require("express").Router();
const orgClinicDrTreatmentsController = require("./controller.orgClinicDrTreatments");
const validate = require("../../middleware/validate");
const orgClinicDrTreatmentsValidation = require("./validation.orgClinicDrTreatments");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(orgClinicDrTreatmentsValidation.getAllFilter),
  orgClinicDrTreatmentsController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(orgClinicDrTreatmentsValidation.create),
  orgClinicDrTreatmentsController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(orgClinicDrTreatmentsValidation.update),
  orgClinicDrTreatmentsController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(orgClinicDrTreatmentsValidation.changeStatus),
  orgClinicDrTreatmentsController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(orgClinicDrTreatmentsValidation.get),
  orgClinicDrTreatmentsController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(orgClinicDrTreatmentsValidation.getById),
  orgClinicDrTreatmentsController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(orgClinicDrTreatmentsValidation.getByOrgId),
  orgClinicDrTreatmentsController.getByOrgId,
);

router.get(
  "/:clinicid/clinic",
  authCheckMiddleware,
  validate(orgClinicDrTreatmentsValidation.getByClinicId),
  orgClinicDrTreatmentsController.getByClinicId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(orgClinicDrTreatmentsValidation.deleteDocument),
  orgClinicDrTreatmentsController.deleteDocument,
);

module.exports = router;
