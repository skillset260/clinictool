const router = require("express").Router();
const appointmentController = require("./controller.appointment");
const validate = require("../../middleware/validate");
const appointmentValidation = require("./validation.appointment");
const { authCheckMiddleware } = require("../../middleware/authenticationCheck");

//-----------------------------------------------------

/**
 * get all user pagination filter
 */
router.post(
  "/",
  authCheckMiddleware,
  validate(appointmentValidation.getAllFilter),
  appointmentController.allFilterPagination,
);

/**
 * get count
 */
router.post(
  "/count",
  authCheckMiddleware,
  validate(appointmentValidation.getAllFilter),
  appointmentController.getCount,
);

router.post(
  "/day-slot-status",
  authCheckMiddleware,
  validate(appointmentValidation.checkSlotAvailability),
  appointmentController.getDaySlotStatus,
);

/**
 * create new document
 */
router.post(
  "/add",
  authCheckMiddleware,
  validate(appointmentValidation.create),
  appointmentController.add,
);

/**
 * update document
 */
router.put(
  "/:id",
  authCheckMiddleware,
  validate(appointmentValidation.update),
  appointmentController.update,
);

/**
 * update arrived document
 */
router.put(
  "/:id/mark-as-arrived",
  authCheckMiddleware,
  validate(appointmentValidation.markAsArrived),
  appointmentController.markAsArrived,
);

/**
 * update status
 */
router.put(
  "/status-change/:id",
  authCheckMiddleware,
  validate(appointmentValidation.changeStatus),
  appointmentController.statusChange,
);

/**
 * list
 */
router.get(
  "/",
  authCheckMiddleware,
  validate(appointmentValidation.get),
  appointmentController.get,
);

/**
 * get document
 */
router.get(
  "/:id",
  authCheckMiddleware,
  validate(appointmentValidation.getById),
  appointmentController.getById,
);

/**
 * get by mobile document
 */
router.get(
  "/:mobile/mobile",
  authCheckMiddleware,
  validate(appointmentValidation.getByMobile),
  appointmentController.getByMobile,
);

/**
 * get org document
 */
router.get(
  "/:orgid/org",
  authCheckMiddleware,
  validate(appointmentValidation.getByOrgId),
  appointmentController.getByOrgId,
);

/**
 * delete document
 */
router.delete(
  "/:id",
  authCheckMiddleware,
  validate(appointmentValidation.deleteDocument),
  appointmentController.deleteDocument,
);

module.exports = router;
