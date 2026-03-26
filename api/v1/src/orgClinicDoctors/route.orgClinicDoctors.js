const router = require("express").Router();
const orgClinicDoctorsController = require("./controller.orgClinicDoctors");
const validate = require("../../middleware/validate");
const orgClinicDoctorsValidation = require("./validation.orgClinicDoctors");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(orgClinicDoctorsValidation.getAllFilter),
  orgClinicDoctorsController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(orgClinicDoctorsValidation.create),
  orgClinicDoctorsController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(orgClinicDoctorsValidation.update),
  orgClinicDoctorsController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(orgClinicDoctorsValidation.changeStatus),
  orgClinicDoctorsController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(orgClinicDoctorsValidation.get),
  orgClinicDoctorsController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(orgClinicDoctorsValidation.getById),
  orgClinicDoctorsController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(orgClinicDoctorsValidation.getByOrgId),
  orgClinicDoctorsController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(orgClinicDoctorsValidation.deleteDocument),
  orgClinicDoctorsController.deleteDocument,
);

module.exports = router;
