const router = require("express").Router();
const complaintController = require("./controller.complaint");
const validate = require("../../middleware/validate");
const complaintValidation = require("./validation.complaint");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(complaintValidation.getAllFilter),
  complaintController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(complaintValidation.create),
  complaintController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(complaintValidation.update),
  complaintController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(complaintValidation.changeStatus),
  complaintController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(complaintValidation.get),
  complaintController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(complaintValidation.getById),
  complaintController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(complaintValidation.getByOrgId),
  complaintController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(complaintValidation.deleteDocument),
  complaintController.deleteDocument,
);

module.exports = router;
