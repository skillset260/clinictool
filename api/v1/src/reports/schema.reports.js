const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");
const { reportTypes, ocrStatusEnum } = require("../../../utils/enumUtils");

const reportsSchema = new mongoose.Schema(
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
    patientId: {
      type: ObjectId,
      required: true,
      index: true,
    },
    patientName: {
      type: String,
      // required: true,
    },
    visitId: {
      type: ObjectId,
      default: null,
    },
    reportType: {
      type: String,
      enum: [...Object.values(reportTypes)],
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    fileUrl: {
      type: String,
      default: null,
    },
    fileName: {
      type: String,
      default: null,
    },
    fileSize: {
      type: Number,
      default: null,
    },
    rawText: {
      type: Object,
      default: {},
    },
    // extractedData: {
    //   type: mongoose.Schema.Types.Mixed,
    //   default: {},
    // },
    ocrStatus: {
      type: String,
      enum: [...Object.values(ocrStatusEnum)],
      default: ocrStatusEnum.pending,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

const searchKeys = ["patientName"];

module.exports = mongoose.model("Reports", reportsSchema);
module.exports.searchKeys = searchKeys;
