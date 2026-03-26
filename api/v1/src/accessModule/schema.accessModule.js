const mongoose = require("mongoose");

const accessModuleSchema = new mongoose.Schema(
  {
    moduleId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    moduleName: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    moduleAction: [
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
    ],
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

const searchKeys = ["moduleName", "moduleId"];

module.exports = mongoose.model("AccessModule", accessModuleSchema);
module.exports.searchKeys = [...searchKeys];
