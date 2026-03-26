const router = require("express").Router();
const investigationController = require("./controller.investigation");
const validate = require("../../middleware/validate");
const investigationValidation = require("./validation.investigation");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(investigationValidation.getAllFilter),
  investigationController.allFilterPagination,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(investigationValidation.create),
  investigationController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(investigationValidation.update),
  investigationController.update,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(investigationValidation.changeStatus),
  investigationController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(investigationValidation.get),
  investigationController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(investigationValidation.getById),
  investigationController.getById,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(investigationValidation.getByOrgId),
  investigationController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(investigationValidation.deleteDocument),
  investigationController.deleteDocument,
);

module.exports = router;
