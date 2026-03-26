const router = require("express").Router();
const reportsController = require("./controller.reports");
const validate = require("../../middleware/validate");
const reportsValidation = require("./validation.reports");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");
const multerImage = require("../../middleware/MulterFileUpload");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(reportsValidation.getAllFilter),
  reportsController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  multerImage.fileUpload.single("file"),
  validate(reportsValidation.create),
  reportsController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(reportsValidation.update),
  reportsController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(reportsValidation.changeStatus),
  reportsController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(reportsValidation.get),
  reportsController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(reportsValidation.getById),
  reportsController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(reportsValidation.getByOrgId),
  reportsController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(reportsValidation.deleteDocument),
  reportsController.deleteDocument,
);

module.exports = router;
