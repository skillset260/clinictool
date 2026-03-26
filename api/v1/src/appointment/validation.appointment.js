const Joi = require("joi").extend(require("@joi/date"));
Joi.joiDate = require("@joi/date")(Joi);
Joi.joiObjectId = require("joi-objectid")(Joi);
const {
  appointmentStatus,
  visitType,
  visitStatus,
} = require("../../../utils/enumUtils");
const commonValidation = require("../../helper/commonValidation");

/**
 * create new document
 */
const create = {
  body: Joi.object().keys({
    clinicId: Joi.string()
      .custom(commonValidation.objectId)
      .allow(null)
      .optional(),
    doctorId: Joi.string()
      .custom(commonValidation.objectId)
      .allow(null)
      .optional(),
    patientId: Joi.string()
      .custom(commonValidation.objectId)
      .allow(null)
      .optional(),
    patientName: Joi.string().allow("").optional(),
    mobile: Joi.string().allow("").optional(),
    dob: Joi.string().allow("").optional(),
    age: Joi.number().allow(0).optional(),
    gender: Joi.string().allow("").optional(),
    appointmentDateTime: Joi.string()
      .custom(commonValidation.checkUTCDateAndtimezone)
      .allow("")
      .optional(),
    notes: Joi.string().trim().allow(""),
    status: Joi.string()
      .valid(...Object.values(appointmentStatus))
      .default(appointmentStatus.booked),
    isWalkIn: Joi.boolean().default(false).optional(),
  }),
};

/**
 * update existing document
 */
const update = {
  body: Joi.object().keys({
    clinicId: Joi.string()
      .custom(commonValidation.objectId)
      .allow(null)
      .optional(),
    doctorId: Joi.string()
      .custom(commonValidation.objectId)
      .allow(null)
      .optional(),
    patientId: Joi.string()
      .custom(commonValidation.objectId)
      .allow(null)
      .optional(),
    patientName: Joi.string().allow("").optional(),
    mobile: Joi.string().allow("").optional(),
    age: Joi.number().allow(0).optional(),
    dob: Joi.string().allow("").optional(),
    gender: Joi.string().allow("").optional(),
    appointmentDateTime: Joi.string()
      .custom(commonValidation.checkUTCDateAndtimezone)
      .allow("")
      .optional(),
    notes: Joi.string().trim().allow(""),
    status: Joi.string()
      .valid(...Object.values(appointmentStatus))
      .default(appointmentStatus.booked),
    isWalkIn: Joi.boolean().optional(),
  }),
  params: Joi.object().keys({
    id: Joi.string().custom(commonValidation.objectId).required(),
  }),
};

/**
 * filter and pagination api
 */
const getAllFilter = {
  body: Joi.object().keys({
    params: Joi.array().items(Joi.string().required()),
    searchValue: Joi.string().allow(""),
    dateFilter: Joi.object()
      .keys({
        startDate: Joi.string().custom(commonValidation.dateFormat).allow(""),
        endDate: Joi.string().custom(commonValidation.dateFormat).allow(""),
        dateFilterKey: Joi.string().allow(""),
      })
      .default({}),
    rangeFilterBy: Joi.object()
      .keys({
        rangeFilterKey: Joi.string().allow(""),
        rangeInitial: Joi.string().allow(""),
        rangeEnd: Joi.string().allow(""),
      })
      .default({})
      .optional(),
    orderBy: Joi.string().allow(""),
    orderByValue: Joi.number().valid(1, -1).allow(""),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
    filterBy: Joi.array().items(
      Joi.object().keys({
        fieldName: Joi.string().allow(""),
        value: Joi.alternatives().try(
          Joi.string().allow(""),
          Joi.number().allow(""),
          Joi.boolean().allow(""),
          Joi.array().items(Joi.string()).default([]),
          Joi.array().items(Joi.number()).default([]),
          Joi.array().items(Joi.boolean()).default([]),
          Joi.array().default([]),
        ),
      }),
    ),
    isPaginationRequired: Joi.boolean().default(true).optional(),
  }),
};

/**
 * get either all data or single document
 */
const get = {
  query: Joi.object()
    .keys({
      _id: Joi.string().custom(commonValidation.objectId).optional(),
    })
    .optional(),
};

/**
 * delete a document
 */
const deleteDocument = {
  params: Joi.object().keys({
    id: Joi.string().custom(commonValidation.objectId).required(),
  }),
};

const getById = {
  params: Joi.object().keys({
    id: Joi.string().custom(commonValidation.objectId).required(),
  }),
};

const markAsArrived = {
  params: Joi.object().keys({
    id: Joi.string().custom(commonValidation.objectId).required(),
  }),
  body: Joi.object().keys({
    status: Joi.string()
      .valid(...Object.values(visitType))
      .required(),
  }),
};

const checkSlotAvailability = {
  body: Joi.object().keys({
    clinicId: Joi.string().custom(commonValidation.objectId).required(),
    doctorId: Joi.string().custom(commonValidation.objectId).required(),
    date: Joi.string().custom(commonValidation.sameOrAfterToday).required(),
  }),
};

const getByOrgId = {
  params: Joi.object().keys({
    orgid: Joi.string().custom(commonValidation.objectId).required(),
  }),
};

const getByMobile = {
  params: Joi.object().keys({
    mobile: Joi.string().required(),
  }),
};

/**
 * change status of document
 */
const changeStatus = {
  params: Joi.object().keys({
    id: Joi.string().custom(commonValidation.objectId).required(),
  }),
};

/**
 * exports
 */
module.exports = {
  create,
  getAllFilter,
  get,
  update,
  deleteDocument,
  changeStatus,
  getById,
  getByOrgId,
  markAsArrived,
  getByMobile,
  checkSlotAvailability,
};
