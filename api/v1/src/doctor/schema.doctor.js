const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");

const doctorSchema = new mongoose.Schema(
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
    doctorName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
    },
    specializations: {
      type: [String],
      required: true,
    },
    qualifications: {
      type: [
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
          _id: false,
        },
      ],
      required: true,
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

const searchKeys = ["doctorName", "specializations"];
module.exports = mongoose.model("Doctor", doctorSchema);
module.exports.searchKeys = searchKeys;
