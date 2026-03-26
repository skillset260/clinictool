const Joi = require("joi").extend(require("@joi/date"));
Joi.joiDate = require("@joi/date")(Joi);
Joi.joiObjectId = require("joi-objectid")(Joi);
const {
  visitType,
  complaintDurationType,
  complaintSeverityType,
  paymentModeEnum,
  discountType,
} = require("../../../utils/enumUtils");
const commonValidation = require("../../helper/commonValidation");

/**
 * create new document
 */
const create = {
  body: Joi.object().keys({
    appointmentId: Joi.string().custom(commonValidation.objectId).required(),
    visitType: Joi.string()
      .valid(...Object.values(visitType))
      .required(),
  }),
};

/**
 * update existing document
 */
const update = {
  body: Joi.object().keys({
    appointmentId: Joi.string()
      .custom(commonValidation.objectId)
      .allow(null)
      .optional(),
    visitType: Joi.string()
      .valid(...Object.values(visitType))
      .optional(),
    complaints: Joi.array()
      .items(
        Joi.object({
          complaintName: Joi.string().allow("").optional(),
          durationValue: Joi.number().min(0).allow(null),
          durationType: Joi.string()
            .valid(...Object.values(complaintDurationType))
            .default(complaintDurationType.days),
          severity: Joi.string()
            .valid(...Object.values(complaintSeverityType))
            .default(complaintSeverityType.medium),
          notes: Joi.string().allow(""),
        }),
      )
      .default([]),
    diagnosis: Joi.array()
      .items(
        Joi.object({
          diagnosisName: Joi.string().allow("").optional(),
          stage: Joi.string().allow("").optional(),
        }),
      )
      .default([]),
    medications: Joi.array()
      .items(
        Joi.object({
          medicationName: Joi.string().allow("").optional(),
          dosage: Joi.string().allow(""),
          frequency: Joi.string().allow(""),
          duration: Joi.string().allow(""),
          instructions: Joi.string().allow(""),
        }),
      )
      .default([]),
    vitals: Joi.array()
      .items(
        Joi.object({
          vitalName: Joi.string().allow("").optional(),
          value: Joi.string().allow(""),
          unit: Joi.string().allow(""),
        }),
      )
      .default([]),
    investigations: Joi.array()
      .items(
        Joi.object({
          investigationName: Joi.string().allow("").optional(),
        }),
      )
      .default([]),
    guidelines: Joi.array()
      .items(
        Joi.object({
          guidelineName: Joi.string().allow("").optional(),
        }),
      )
      .default([]),
    treatments: Joi.array()
      .items(
        Joi.object({
          treatmentName: Joi.string().allow("").optional(),
          chargeAmount: Joi.number().allow().optional(),
        }),
      )
      .default([]),
    notes: Joi.string().allow(""),
    followupDuration: Joi.string().allow(""),
    nextFollowUpDate: Joi.string()
      .custom(commonValidation.dateFormat)
      .allow(""),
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

const getByOrgId = {
  params: Joi.object().keys({
    orgid: Joi.string().custom(commonValidation.objectId).required(),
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
};
