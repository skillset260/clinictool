const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");
const {
  visitType,
  appointmentStatus,
  appointmentMode,
} = require("../../../utils/enumUtils");

const appointmentSchema = new mongoose.Schema(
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
    slotStartTime: {
      type: String,
      default: "",
      trim: true,
    },
    slotEndTime: {
      type: String,
      default: "",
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
    appointmentDateTime: {
      type: Date,
      default: "",
    },
    visitType: {
      type: String,
      default: visitType.blank,
      enum: [...Object.values(visitType)],
    },
    status: {
      type: String,
      default: appointmentStatus.booked,
      enum: [...Object.values(appointmentStatus)],
    },
    appointmentMode: {
      type: String,
      required: true,
      enum: [...Object.values(appointmentMode)],
    },
    notes: {
      type: String,
      default: "",
      trim: true,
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
    isWalkIn: {
      type: Boolean,
      default: false,
    },
    isOverflow: {
      type: Boolean,
      default: false,
    },
    actualCheckInTime: {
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

const searchKeys = ["patientName", "mobile"];
module.exports = mongoose.model("Appointment", appointmentSchema);
module.exports.searchKeys = searchKeys;
