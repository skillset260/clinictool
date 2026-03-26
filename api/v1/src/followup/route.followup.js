const router = require("express").Router();
const followupController = require("./controller.followup");
const validate = require("../../middleware/validate");
const followupValidation = require("./validation.followup");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */

router.post(
  "/",
  authCheckMiddleware,
  validate(followupValidation.getAllFilter),
  followupController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(followupValidation.create),
  followupController.add,
);

/**
 * get document
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(followupValidation.get),
  followupController.get,
);

/**
 * delete document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(followupValidation.getById),
  followupController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(followupValidation.getByOrgId),
  followupController.getByOrgId,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(followupValidation.update),
  followupController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(followupValidation.changeStatus),
  followupController.statusChange,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(followupValidation.deleteDocument),
  followupController.deleteDocument,
);

module.exports = router;
