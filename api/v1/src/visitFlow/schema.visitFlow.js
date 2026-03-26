const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");
const {
  complaintDurationType,
  complaintSeverityType,
  visitType,
  visitStatus,
} = require("../../../utils/enumUtils");

const visitFlowSchema = new mongoose.Schema(
  {
    visitId: {
      type: ObjectId,
      default: null,
    },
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
    appointmentId: {
      type: ObjectId,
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
    notes: {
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

module.exports = mongoose.model("VisitFlow", visitFlowSchema);
module.exports.searchKeys = [...searchKeys];
