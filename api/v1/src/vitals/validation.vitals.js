const Joi = require("joi").extend(require("@joi/date"));
Joi.joiDate = require("@joi/date")(Joi);
Joi.joiObjectId = require("joi-objectid")(Joi);
const { genderType } = require("../../../utils/enumUtils");
const commonValidation = require("../../helper/commonValidation");

const ageRangeValidation = Joi.object({
  minAge: Joi.number().min(0).required(),
  maxAge: Joi.number().greater(Joi.ref("minAge")).required(),
  minValue: Joi.number().required(),
  maxValue: Joi.number().greater(Joi.ref("minValue")).required(),
  gender: Joi.string()
    .valid(...Object.values(genderType))
    .optional()
    .default(genderType.all),
});

/**
 * create new document
 */

const ageRangeSchema = Joi.object({
  minAge: Joi.number().required(),
  maxAge: Joi.number().required(),
  minValue: Joi.number().required(),
  maxValue: Joi.number().required(),
  gender: Joi.string().valid("MALE", "FEMALE", "OTHER", "ALL").default("All"),
});
const create = Joi.object({
  organizationId: Joi.string().required(),
  organizationName: Joi.string().required(),
  name: Joi.string().required(),
  code: Joi.string().required(),
  unit: Joi.string().required(),
  gender: Joi.string()
    .valid(...Object.values(genderType))
    .optional(),
  isNumeric: Joi.boolean().optional(),
  ageWiseNormalRanges: Joi.array().items(ageRangeSchema).optional(),
  description: Joi.string().allow("").optional(),
});

/**
 * update existing document
 */
const update = {
  body: Joi.object().keys({
    name: Joi.string().trim().required(),
    code: Joi.string().uppercase().trim().min(1).required(),
    unit: Joi.string().trim().required(),
    gender: Joi.string()
    .valid(...Object.values(genderType))
    .optional(),
    isNumeric: Joi.boolean().optional().default(true),
    ageWiseNormalRanges: Joi.array()
      .items(ageRangeValidation)
      .optional()
      .default([]),
    description: Joi.string().allow("").optional(),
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
