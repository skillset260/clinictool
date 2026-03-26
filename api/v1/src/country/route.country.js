const router = require("express").Router();
const countryController = require("./controller.country");

/**
 * get all
 */
router.get("/", countryController.getAll);

module.exports = router;
