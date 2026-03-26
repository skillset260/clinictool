const router = require("express").Router();
const accessModuleController = require("./controller.accessModule");
const validate = require("../../middleware/validate");
const accessModuleValidation = require("./validation.accessModule");

//-----------------------------------------------------

/**
 * create new document
 */
router.post(
  "/add",
  validate(accessModuleValidation.create),
  accessModuleController.add
);
/**
 * get document
 */
router.get(
  "/",
  validate(accessModuleValidation.get),
  accessModuleController.get
);
/**
 * update document
 */
router.put(
  "/:id",
  validate(accessModuleValidation.update),
  accessModuleController.update
);
/**
 * delete document
 */
router.delete(
  "/:id",
  validate(accessModuleValidation.deleteDocument),
  accessModuleController.deleteDocument
);

module.exports = router;
