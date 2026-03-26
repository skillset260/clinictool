const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");

const moduleActionSchema = new mongoose.Schema(
  {
    actionId: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    actionUrl: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    actionName: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
  },
  { _id: false },
);

const moduleSchema = new mongoose.Schema(
  {
    moduleId: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    moduleName: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    moduleAction: [moduleActionSchema],
  },
  { _id: false },
);

const userRoleSchema = new mongoose.Schema(
  {
    organizationId: {
      type: ObjectId,
      required: true,
      index: true,
    },
    organizationName: {
      type: String,
      required: true,
    },
    roleName: {
      type: String,
      required: true,
      trim: true,
    },
    modules: [moduleSchema],
    isDefault: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

const searchKeys = ["roleName", "moduleId"];

module.exports = mongoose.model("UserRole", userRoleSchema);
module.exports.searchKeys = [...searchKeys];
