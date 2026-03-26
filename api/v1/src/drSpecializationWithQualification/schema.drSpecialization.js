const mongoose = require("mongoose");

const qualificationSchema = new mongoose.Schema(
  {
    abbreviation: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

const drSpecializationSchema = new mongoose.Schema(
  {
    qualifications: {
      type: [qualificationSchema],
      required: true,
    },
    specializations: {
      type: [String],
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

// Optional search keys
const searchKeys = ["qualifications.abbreviation", "specializations"];
module.exports = mongoose.model(
  "DrSpecializationWithQualification",
  drSpecializationSchema,
);
module.exports.searchKeys = searchKeys;
