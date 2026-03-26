const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");

const InvestigationSchema = new mongoose.Schema(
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
    investigationName: {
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

const searchKeys = ["investigationName"];
module.exports = mongoose.model("Investigation", InvestigationSchema);
module.exports.searchKeys = searchKeys;
