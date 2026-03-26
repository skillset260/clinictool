const router = require("express").Router();
const ledgerController = require("./controller.ledger");
const validate = require("../../middleware/validate");
const ledgeralidation = require("./validation.ledger");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(ledgeralidation.getAllFilter),
  ledgerController.allFilterPagination,
);

module.exports = router;
