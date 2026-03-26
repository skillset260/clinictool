const Joi = require("joi").extend(require("@joi/date"));
Joi.joiDate = require("@joi/date")(Joi);
Joi.joiObjectId = require("joi-objectid")(Joi);
const { dosageFormType, medicationRoute } = require("../../../utils/enumUtils");
const commonValidation = require("../../helper/commonValidation");

/**
 * create new document
 */
const create = {
  body: Joi.object().keys({
    name: Joi.string().required(),
    brandName: Joi.string().optional().allow(""),
    genericName: Joi.string().optional().allow(""),
    strength: Joi.string().required(),
    dosageForm: Joi.string()
      .valid(...Object.values(dosageFormType))
      .required(),
    route: Joi.string()
      .valid(...Object.values(medicationRoute))
      .default(medicationRoute.oral)
      .optional(),
    isControlledDrug: Joi.boolean().optional(),
    notes: Joi.string().optional().allow(""),
  }),
};

/**
 * update existing document
 */
const update = {
  body: Joi.object().keys({
    name: Joi.string().required(),
    brandName: Joi.string().optional().allow(""),
    genericName: Joi.string().optional().allow(""),
    strength: Joi.string().required(),
    dosageForm: Joi.string()
      .valid(...Object.values(dosageFormType))
      .required(),
    route: Joi.string()
      .valid(...Object.values(medicationRoute))
      .default(medicationRoute.oral)
      .optional(),
    isControlledDrug: Joi.boolean().optional(),
    notes: Joi.string().optional().allow(""),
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
