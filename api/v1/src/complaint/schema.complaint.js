const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");
const { bodySystemType } = require("../../../utils/enumUtils");

const complaintSchema = new mongoose.Schema(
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
      type: String, // "Fever", "Headache"
      required: true,
      trim: true,
      index: true,
    },
    bodySystem: {
      type: String,
      enum: [...Object.values(bodySystemType)],
      default: bodySystemType.general,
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

const searchKeys = ["name"];

module.exports = mongoose.model("Complaint", complaintSchema);
module.exports.searchKeys = [...searchKeys];
