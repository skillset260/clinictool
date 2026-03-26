const router = require("express").Router();
const clinicController = require("./controller.clinic");
const validate = require("../../middleware/validate");
const clinicValidation = require("./validation.clinic");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(clinicValidation.getAllFilter),
  clinicController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(clinicValidation.create),
  clinicController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(clinicValidation.update),
  clinicController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(clinicValidation.changeStatus),
  clinicController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(clinicValidation.get),
  clinicController.get,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(clinicValidation.getByOrgId),
  clinicController.getByOrgId,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(clinicValidation.getById),
  clinicController.getById,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(clinicValidation.deleteDocument),
  clinicController.deleteDocument,
);

module.exports = router;
