const router = require("express").Router();
const guidelinesController = require("./controller.guidelines");
const validate = require("../../middleware/validate");
const guidelinesValidation = require("./validation.guidelines");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(guidelinesValidation.getAllFilter),
  guidelinesController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(guidelinesValidation.create),
  guidelinesController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(guidelinesValidation.update),
  guidelinesController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(guidelinesValidation.changeStatus),
  guidelinesController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(guidelinesValidation.get),
  guidelinesController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(guidelinesValidation.getById),
  guidelinesController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(guidelinesValidation.getByOrgId),
  guidelinesController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(guidelinesValidation.deleteDocument),
  guidelinesController.deleteDocument,
);

module.exports = router;
