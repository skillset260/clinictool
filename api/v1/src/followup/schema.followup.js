const { ObjectId } = require("mongodb");
const mongoose = require("mongoose");
const { followupStatus } = require("../../../utils/enumUtils");

const followupSchema = new mongoose.Schema(
  {
    organizationId: {
      type: ObjectId,
      default: null,
    },
    organizationName: {
      type: String,
      default: "",
      trim: true,
    },
    clinicId: {
      type: ObjectId,
      default: null,
    },
    clinicName: {
      type: String,
      default: "",
      trim: true,
    },
    doctorId: {
      type: ObjectId,
      default: null,
    },
    doctorName: {
      type: String,
      default: "",
      trim: true,
    },
    visitId: {
      type: ObjectId,
      required: true,
      trim: true,
    },
    patientId: {
      type: ObjectId,
      default: null,
    },
    patientName: {
      type: String,
      required: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
    },
    gender: {
      type: String,
      default: "",
    },
    dob: {
      type: String,
      trim: true,
      default: "",
    },
    age: {
      type: Number,
      default: 0,
    },
    opdNumber: {
      type: String,
      default: "",
    },
    note: {
      type: String,
      default: "",
      trim: true,
    },
    nextFollowupRequired: {
      type: Boolean,
      default: false,
    },
    nextFollowupDate: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: [...Object.values(followupStatus)],
      default: followupStatus.pending,
      trim: true,
    },
    followupById: {
      type: ObjectId,
      required: true,
    },
    followupByName: {
      type: String,
      required: true,
    },
    followupDate: {
      type: String,
      default: "",
      trim: true,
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
  {
    timestamps: true,
  },
);

const searchKeys = ["patientName", "mobile", "createdAt"];

module.exports = mongoose.model("followup", followupSchema);
module.exports.searchKeys = [...searchKeys];
