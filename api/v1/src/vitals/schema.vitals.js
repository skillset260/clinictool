const mongoose = require("mongoose");
const { genderType } = require("../../../utils/enumUtils");
const { ObjectId } = require("mongodb");

const ageRangeSchema = new mongoose.Schema(
  {
    minAge: {
      type: Number, // years
      required: true,
    },
    maxAge: {
      type: Number, // years
      required: true,
    },
    minValue: {
      type: Number, // numeric min
      required: true,
    },
    maxValue: {
      type: Number, // numeric max
      required: true,
    },
    gender: {
      type: String,
      enum: [...Object.values(genderType)],
      set: (v) => v?.toUpperCase(),
      default: genderType.all,
    },
  },
  { _id: false },
);

const vitalsSchema = new mongoose.Schema(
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
    code: {
      type: String,
      default: "",
      uppercase: true,
    },
    unit: {
      type: String,
      default: "",
    },
    gender: {
      type: String,
      enum: [...Object.values(genderType)],
      set: (v) => v?.toUpperCase(),
      default: genderType.all,
    },
    isNumeric: {
      type: Boolean,
      default: true,
    },
    ageWiseNormalRanges: {
      type: [ageRangeSchema],
      default: [],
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

const searchKeys = ["name", "code"];

module.exports = mongoose.model("Vitals", vitalsSchema);
module.exports.searchKeys = [...searchKeys];
