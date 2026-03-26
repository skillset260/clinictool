const router = require("express").Router();
const visitController = require("./controller.visit");
const validate = require("../../middleware/validate");
const visitValidation = require("./validation.visit");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(visitValidation.getAllFilter),
  visitController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(visitValidation.create),
  visitController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(visitValidation.update),
  visitController.update,
);

/**
 * update status document
 */
router.put(
  "/:id/mark-completed",
  authCheckMiddleware,
  validate(visitValidation.getById),
  visitController.completeVisit,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(visitValidation.changeStatus),
  visitController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(visitValidation.get),
  visitController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(visitValidation.getById),
  visitController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(visitValidation.getByOrgId),
  visitController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(visitValidation.deleteDocument),
  visitController.deleteDocument,
);

module.exports = router;
