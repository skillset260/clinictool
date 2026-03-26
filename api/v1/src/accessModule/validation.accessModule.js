const Joi = require("joi");
Joi.joiObjectId = require("joi-objectid")(Joi);
const commonValidation = require("../../helper/commonValidation");

// Create
const create = {
  body: Joi.object({
    moduleId: Joi.string().trim().uppercase().required().messages({
      "string.empty": "Module ID is required",
      "any.required": "Module ID is required",
    }),
    moduleName: Joi.string().trim().lowercase().required().messages({
      "string.empty": "Module Name is required",
      "any.required": "Module Name is required",
    }),
    moduleAction: Joi.array()
      .items(
        Joi.object({
          actionId: Joi.string().trim().uppercase().required().messages({
            "string.empty": "Action ID is required",
            "any.required": "Action ID is required",
          }),
          actionUrl: Joi.string().trim().lowercase().required().messages({
            "string.empty": "Action URL is required",
            "any.required": "Action URL is required",
          }),
          actionName: Joi.string().trim().lowercase().required().messages({
            "string.empty": "Action Name is required",
            "any.required": "Action Name is required",
          }),
        }),
      )
      .min(1)
      .required()
      .messages({
        "array.min": "At least one action is required",
        "any.required": "Module actions are required",
      }),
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

// Update
const update = {
  params: Joi.object({
    id: Joi.string().custom(commonValidation.objectId).required(),
  }),
  body: Joi.object({
    moduleId: Joi.string().trim().uppercase().required().messages({
      "string.empty": "Module ID is required",
      "any.required": "Module ID is required",
    }),
    moduleName: Joi.string().trim().lowercase().required().messages({
      "string.empty": "Module Name is required",
      "any.required": "Module Name is required",
    }),
    moduleAction: Joi.array()
      .items(
        Joi.object({
          actionId: Joi.string().trim().uppercase().required().messages({
            "string.empty": "Action ID is required",
            "any.required": "Action ID is required",
          }),
          actionUrl: Joi.string().trim().lowercase().required().messages({
            "string.empty": "Action URL is required",
            "any.required": "Action URL is required",
          }),
          actionName: Joi.string().trim().lowercase().required().messages({
            "string.empty": "Action Name is required",
            "any.required": "Action Name is required",
          }),
        }),
      )
      .min(1)
      .required()
      .messages({
        "array.min": "At least one action is required",
        "any.required": "Module actions are required",
      }),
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
  get,
  update,
  deleteDocument,
};
