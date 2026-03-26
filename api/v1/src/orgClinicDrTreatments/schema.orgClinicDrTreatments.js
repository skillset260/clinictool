const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");
const { dayOfWeek } = require("../../../utils/enumUtils");

const orgClinicDrTreatmentsSchema = new mongoose.Schema(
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
    clinicId: {
      type: ObjectId,
      required: true,
      index: true,
    },
    clinicName: {
      type: String,
      required: true,
    },
    doctorId: {
      type: ObjectId,
      required: true,
      index: true,
    },
    doctorName: {
      type: String,
      required: true,
    },
    treatmentId: {
      type: ObjectId,
      required: true,
      index: true,
    },
    treatmentName: {
      type: String,
      required: true,
      trim: true,
    },
    chargeAmount: {
      type: Number,
      required: true,
      min: 0,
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

const searchKeys = ["clinicName", "doctorName", "treatmentName"];
module.exports = mongoose.model(
  "orgClinicDrTreatments",
  orgClinicDrTreatmentsSchema,
);
module.exports.searchKeys = searchKeys;
