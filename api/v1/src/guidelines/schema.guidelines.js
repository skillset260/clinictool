const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");

const GuidelineSchema = new mongoose.Schema(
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
    guidelineName: {
      type: String,
      required: true,
      trim: true,
      index: true,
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

const searchKeys = ["guidelineName"];
module.exports = mongoose.model("Guideline", GuidelineSchema);
module.exports.searchKeys = searchKeys;
