// model schema starts here
const {
  genderType,
  visitType,
  bloodGroupType,
} = require("../../../utils/enumUtils");
const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");
const cacheHelper = require("../../helper/cacheHelper");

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
      default: "HOME",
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

const patientSchema = new mongoose.Schema(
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
    firstName: {
      type: String,
      default: "",
      trim: true,
    },
    lastName: {
      type: String,
      default: "",
      trim: true,
    },
    mobile: {
      type: String,
      default: "",
      trim: true,
    },
    mobileWithCode: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      index: true,
      default: "",
      trim: true,
    },
    altMobile: {
      type: String,
      default: "",
      trim: true,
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
    gender: {
      type: String,
      default: genderType.blank,
      enum: [...Object.values(genderType)],
    },
    address: {
      type: addressSchema,
      default: {},
    },
    bloodGroup: {
      type: String,
      default: bloodGroupType.blank,
      enum: [...Object.values(bloodGroupType)],
    },
    dueAmt: {
      type: Number,
      default: 0,
    },
    dueDate: {
      type: String,
      default: "",
    },
    createdById: {
      type: ObjectId,
      default: null,
    },
    createdByName: {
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

// ---------------- POST HOOKS ----------------
const clearCache = async () => {
  try {
    await cacheHelper.emptyRedisDatabase("Patient");
  } catch (err) {
    console.error("Cache clear failed:", err);
  }
};

[
  "save",
  "findOneAndUpdate",
  "updateOne",
  "updateMany",
  "findOneAndDelete",
].forEach((hook) => {
  patientSchema.post(hook, clearCache);
});

const searchKeys = ["firstName", "lastName", "mobile", "email", "createdAt"];
module.exports = mongoose.model("PatientDetails", patientSchema);
module.exports.searchKeys = [...searchKeys];

// model schema ends here
