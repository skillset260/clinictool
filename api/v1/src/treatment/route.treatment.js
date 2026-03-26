const router = require("express").Router();
const treatmentController = require("./controller.treatment");
const validate = require("../../middleware/validate");
const treatmentValidation = require("./validation.treatment");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(treatmentValidation.getAllFilter),
  treatmentController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(treatmentValidation.create),
  treatmentController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(treatmentValidation.update),
  treatmentController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(treatmentValidation.changeStatus),
  treatmentController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(treatmentValidation.get),
  treatmentController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(treatmentValidation.getById),
  treatmentController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(treatmentValidation.getByOrgId),
  treatmentController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(treatmentValidation.deleteDocument),
  treatmentController.deleteDocument,
);

module.exports = router;
