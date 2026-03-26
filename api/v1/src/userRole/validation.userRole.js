const Joi = require("joi");
Joi.joiObjectId = require("joi-objectid")(Joi);
const commonValidation = require("../../helper/commonValidation");

// Create
const create = {
  body: Joi.object({
    roleName: Joi.string().required(),
    modules: Joi.array()
      .items(
        Joi.object({
          moduleId: Joi.string().uppercase().required(),
          moduleName: Joi.string().lowercase().required(),
          moduleAction: Joi.array()
            .items(
              Joi.object({
                actionId: Joi.string().uppercase().required(),
                actionUrl: Joi.string().lowercase().required(),
                actionName: Joi.string().lowercase().required(),
              }),
            )
            .required(),
        }),
      )
      .required(),
  }),
};

/**
 * filter pagination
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

// Read
const get = {
  query: Joi.object({
    moduleId: Joi.string().optional(),
    moduleName: Joi.string().optional(),
    isActive: Joi.boolean().optional(),
  }),
};

// Get Single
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

// Update
const update = {
  params: Joi.object({
    id: Joi.string().custom(commonValidation.objectId).required(),
  }),
  body: Joi.object({
    roleName: Joi.string().optional(),
    modules: Joi.array()
      .items(
        Joi.object({
          moduleId: Joi.string().uppercase().required(),
          moduleName: Joi.string().lowercase().required(),
          moduleAction: Joi.array()
            .items(
              Joi.object({
                actionId: Joi.string().uppercase().required(),
                actionUrl: Joi.string().lowercase().required(),
                actionName: Joi.string().lowercase().required(),
              }),
            )
            .optional(),
        }),
      )
      .optional(),
  }),
};

// Delete
const deleteDocument = {
  params: Joi.object({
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
  getById,
  getByOrgId,
  update,
  deleteDocument,
};
