const Joi = require("joi").extend(require("@joi/date"));
Joi.joiDate = require("@joi/date")(Joi);
Joi.joiObjectId = require("joi-objectid")(Joi);
const commonValidation = require("../../helper/commonValidation");
const {
  genderType,
  bloodGroupType,
  discountType,
  paymentModeEnum,
} = require("../../../utils/enumUtils");

/**
 * create new document
 */
const create = {
  body: Joi.object().keys({
    firstName: Joi.string().allow("").optional(),
    lastName: Joi.string().allow("").optional(),
    mobile: Joi.string()
      .custom(commonValidation.indianMobile)
      .allow("")
      .optional(),
    altMobile: Joi.string()
      .custom(commonValidation.indianMobile)
      .allow("")
      .optional(),
    email: Joi.string()
      .custom(commonValidation.emailFormat)
      .allow("")
      .optional(),
    dob: Joi.string().custom(commonValidation.dateFormat).allow("").optional(),
    age: Joi.number().allow(0).optional(),
    gender: Joi.string()
      .valid(...Object.values(genderType))
      .optional(),
    bloodGroup: Joi.string()
      .valid(...Object.values(bloodGroupType))
      .optional(),
    address: Joi.object()
      .keys({
        countryId: Joi.string()
          .custom(commonValidation.objectId)
          .allow(null)
          .optional(),
        state: Joi.string().allow("").optional(),
        city: Joi.string().allow("").optional(),
        pincode: Joi.string()
          .pattern(/^[0-9]{6}$/)
          .allow("")
          .optional(),
        addressLine1: Joi.string().allow("").optional(),
        addressLine2: Joi.string().allow("").optional(),
        landmark: Joi.string().allow("").optional(),
        isActive: Joi.boolean().optional(),
      })
      .default({}),
  }),
};

/**
 * update existing document
 */

const update = {
  body: Joi.object().keys({
    firstName: Joi.string().allow("").optional(),
    lastName: Joi.string().allow("").optional(),
    mobile: Joi.string()
      .custom(commonValidation.indianMobile)
      .allow("")
      .optional(),
    altMobile: Joi.string()
      .custom(commonValidation.indianMobile)
      .allow("")
      .optional(),
    email: Joi.string()
      .custom(commonValidation.emailFormat)
      .allow("")
      .optional(),
    dob: Joi.string().custom(commonValidation.dateFormat).allow("").optional(),
    age: Joi.number().allow(0).optional(),
    gender: Joi.string()
      .valid(...Object.values(genderType))
      .optional(),
    bloodGroup: Joi.string()
      .valid(...Object.values(bloodGroupType))
      .optional(),
    address: Joi.object()
      .keys({
        countryId: Joi.string()
          .custom(commonValidation.objectId)
          .allow(null)
          .optional(),
        state: Joi.string().allow("").optional(),
        city: Joi.string().allow("").optional(),
        pincode: Joi.string()
          .pattern(/^[0-9]{6}$/)
          .allow("")
          .optional(),
        addressLine1: Joi.string().allow("").optional(),
        addressLine2: Joi.string().allow("").optional(),
        landmark: Joi.string().allow("").optional(),
        isActive: Joi.boolean().optional(),
      })
      .default({}),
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
      email: Joi.string().email().required(),
      password: Joi.string().required(),
    })
    .required(),
};

/**
 * login with google
 */
const googleLogin = {
  body: Joi.object()
    .keys({
      tokenId: Joi.string().required(),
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
 * update existing document with payment details
 */
const updatePayment = {
  body: Joi.object().keys({
    visitId: Joi.string()
      .custom(commonValidation.objectId)
      .allow(null)
      .optional(),
    patientId: Joi.string()
      .custom(commonValidation.objectId)
      .allow(null)
      .optional(),
    discountType: Joi.string()
      .valid(discountType.flat, discountType.percentage, discountType.none)
      .required(),
    discountValue: Joi.string().required(),
    dueDate: Joi.string().allow("").optional(),
    receivedAmount: Joi.number().required(),
    paymentMode: Joi.string()
      .valid(...Object.values(paymentModeEnum))
      .required(),
    txnDate: Joi.string().custom(commonValidation.dateFormat).required(),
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
  loginValid,
  googleLogin,
  getById,
  getByOrgId,
  refreshTokenValid,
  changePasswordValid,
  resetPasswordValid,
  getaccessByUserId,
  updatePayment,
};
