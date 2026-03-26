const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");
const { diagnosisCategory } = require("../../../utils/enumUtils");

const diagnosisSchema = new mongoose.Schema(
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
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    icdCode: {
      type: String, // ICD-10 code
      index: true,
    },
    category: {
      type: String, // Chronic / Acute
      default: diagnosisCategory.blank,
      enum: [...Object.values(diagnosisCategory)],
    },
    description: {
      type: String,
      default: "",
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

const searchKeys = ["name", "icdCode"];
module.exports = mongoose.model("Diagnosis", diagnosisSchema);
module.exports.searchKeys = searchKeys;
