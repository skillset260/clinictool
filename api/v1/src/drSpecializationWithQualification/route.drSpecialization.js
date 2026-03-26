const router = require("express").Router();
const drSpecializationController = require("./controller.drSpecialization");

/**
 * get all
 */
router.get("/", drSpecializationController.getAll);

module.exports = router;
