const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");
const {
  complaintDurationType,
  complaintSeverityType,
  visitType,
  visitStatus,
  paymentModeEnum,
  discountType,
} = require("../../../utils/enumUtils");

const visitSchema = new mongoose.Schema(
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
    patientId: {
      type: ObjectId,
      required: true,
      index: true,
    },
    patientName: {
      type: String,
      required: true,
    },
    mobile: {
      type: String,
      default: "",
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
    appointmentId: {
      type: ObjectId,
      required: true,
    },
    opdNumber: {
      type: String,
      required: true,
    },
    visitType: {
      type: String,
      required: true,
      enum: [...Object.values(visitType)],
    },
    visitStatus: {
      type: String,
      enum: [...Object.values(visitStatus)],
      default: visitStatus.inProgress,
    },
    complaints: {
      type: [
        {
          complaintName: {
            type: String,
            default: "",
          },
          durationValue: {
            type: Number,
            default: null,
          },
          durationType: {
            type: String,
            enum: [...Object.values(complaintDurationType)],
            default: complaintDurationType.days,
          },
          severity: {
            type: String,
            enum: [...Object.values(complaintSeverityType)],
            default: complaintSeverityType.medium,
          },
          notes: {
            type: String,
            default: "",
          },
        },
      ],
      default: [],
    },
    diagnosis: {
      type: [
        {
          diagnosisName: {
            type: String,
            default: "",
          },
          stage: {
            type: String,
            default: "",
          },
        },
      ],
      default: [],
    },
    medications: {
      type: [
        {
          medicationName: {
            type: String,
            default: "",
          },
          dosage: {
            type: String,
            default: "",
          },
          frequency: {
            type: String,
            default: "",
          },
          duration: {
            type: String,
            default: "",
          },
          instructions: {
            type: String,
            default: "",
          },
        },
      ],
      default: [],
    },
    vitals: {
      type: [
        {
          vitalName: {
            type: String,
            default: "",
          },
          value: {
            type: String,
            default: "",
          },
          unit: {
            type: String,
            default: "",
          },
        },
      ],
      default: [],
    },
    investigations: {
      type: [
        {
          investigationName: {
            type: String,
            default: "",
          },
        },
      ],
      default: [],
    },
    guidelines: {
      type: [
        {
          guidelineName: {
            type: String,
            default: "",
          },
        },
      ],
      default: [],
    },
    treatments: {
      type: [
        {
          treatmentName: {
            type: String,
            default: "",
          },
          chargeAmount: {
            type: Number,
            default: 0,
          },
        },
      ],
      default: [],
    },
    totalTreatmentCharge: {
      type: Number,
      default: 0,
    },
    discountType: {
      type: String,
      enum: [discountType.percentage, discountType.flat, discountType.none],
      default: discountType.none,
      trim: true,
    },
    discountValue: {
      type: String,
      default: "",
    },
    calculatedDisAmt: {
      type: Number,
      default: 0,
    },
    amtAfterDiscount: {
      type: Number,
      default: 0,
    },
    receivedAmt: {
      type: Number,
      default: 0,
    },
    dueAmt: {
      type: Number,
      default: 0,
    },
    dueDate: {
      type: String,
      default: "",
    },
    paymentMode: {
      type: String,
      enum: [...Object.values(paymentModeEnum)],
      default: paymentModeEnum.cash,
    },
    txnDate: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
    followupDuration: {
      type: String,
      default: "",
    },
    nextFollowUpDate: {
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
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const searchKeys = ["patientName", "mobile"];

module.exports = mongoose.model("Visit", visitSchema);
module.exports.searchKeys = [...searchKeys];
