const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");

const addressSchema = new mongoose.Schema(
  {
    countryId: {
      type: ObjectId,
      default: null,
    },
    country: {
      type: String,
      default: "",
      trim: true,
    },
    state: {
      type: String,
      trim: true,
      default: "",
    },
    city: {
      type: String,
      trim: true,
      default: "",
    },
    pincode: {
      type: String,
      default: "",
      trim: true,
    },
    addressLine1: {
      type: String,
      default: "",
      trim: true,
    },
    addressLine2: {
      type: String,
      default: "",
      trim: true,
    },
    landmark: {
      type: String,
      default: "",
      trim: true,
    },
    addressType: {
      type: String,
      default: "WORK",
      trim: true,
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

const clinicSchema = new mongoose.Schema(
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
    clinicName: {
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
    mobileWithCode: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
    },
    address: {
      type: addressSchema,
      default: {},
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

const searchKeys = ["clinicName", "mobile", "address"];
module.exports = mongoose.model("Clinic", clinicSchema);
module.exports.searchKeys = searchKeys;
