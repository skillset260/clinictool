const Joi = require("joi").extend(require("@joi/date"));
Joi.joiDate = require("@joi/date")(Joi);
Joi.joiObjectId = require("joi-objectid")(Joi);
const commonValidation = require("../../helper/commonValidation");

/**
 * create new document
 */
const create = {
  body: Joi.object().keys({
    name: Joi.string().required(),
    mobile: Joi.string().required(),
    email: Joi.string().lowercase().required(),
    password: Joi.string().optional(),
    roleId: Joi.string().custom(commonValidation.objectId).required(),
    allowedClinics: Joi.array().items(Joi.string().required()).optional(),
  }),
};

/**
 * update existing document
 */
const update = {
  body: Joi.object().keys({
    name: Joi.string().required(),
    mobile: Joi.string().required(),
    email: Joi.string().lowercase().required(),
    roleId: Joi.string()
      .custom(commonValidation.objectId)
      .allow(null)
      .optional(),
    allowedClinics: Joi.array().items(Joi.string().required()).optional(),
  }),
  params: Joi.object().keys({
    id: Joi.string().custom(commonValidation.objectId).required(),
  }),
};

/**
 * update profile existing document
 */
const updateProfile = {
  body: Joi.object().keys({
    name: Joi.string().required(),
    mobile: Joi.string().required(),
    email: Joi.string().lowercase().required(),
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

const getaccessByUserId = {
  params: Joi.object().keys({
    userid: Joi.string().custom(commonValidation.objectId).required(),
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
 * resetPasswordValid of document
 */
const resetPasswordValid = {
  params: Joi.object().keys({
    id: Joi.string().custom(commonValidation.objectId).required(),
  }),
  body: Joi.object()
    .keys({
      password: Joi.string().required(),
    })
    .required(),
};

/**
 * login
 */
const loginValid = {
  body: Joi.object()
    .keys({
      email: Joi.string().required(),
      password: Joi.string().required(),
    })
    .required(),
};
/**
 * changePassword
 */
const changePasswordValid = {
  body: Joi.object()
    .keys({
      currentPassword: Joi.string().required(),
      newPassword: Joi.string().required(),
    })
    .required(),
};

const refreshTokenValid = {
  body: Joi.object()
    .keys({
      refreshToken: Joi.string().required(),
    })
    .required(),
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
  loginValid,
  getById,
  getByOrgId,
  refreshTokenValid,
  changePasswordValid,
  resetPasswordValid,
  getaccessByUserId,
  updateProfile,
};
