const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");
const { dosageFormType, medicationRoute } = require("../../../utils/enumUtils");

const medicationSchema = new mongoose.Schema(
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
      type: String, // "Paracetamol"
      required: true,
      trim: true,
      index: true,
    },
    brandName: {
      type: String, // "Calpol"
      default: "",
      trim: true,
    },
    genericName: {
      type: String, // "Acetaminophen"
      default: "",
      trim: true,
    },
    strength: {
      type: String, // "500 mg"
      default: "",
    },
    dosageForm: {
      type: String,
      enum: [...Object.values(dosageFormType)],
      default: dosageFormType.blank,
    },
    route: {
      type: String,
      enum: [...Object.values(medicationRoute)],
      default: medicationRoute.oral,
    },
    isControlledDrug: {
      type: Boolean,
      default: false,
    },
    notes: {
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
  { timestamps: true },
);

const searchKeys = ["name", "unit", "normalRange"];
module.exports = mongoose.model("Medication", medicationSchema);
module.exports.searchKeys = searchKeys;
