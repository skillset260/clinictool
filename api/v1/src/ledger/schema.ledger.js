const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");
const {
  transactionType,
  paymentModeEnum,
  discountType,
} = require("../../../utils/enumUtils");

const LedgerSchema = new mongoose.Schema(
  {
    organizationId: {
      type: ObjectId,
      default: null,
    },
    organizationName: {
      type: String,
      default: "",
    },
    clinicId: {
      type: ObjectId,
      default: null,
    },
    clinicName: {
      type: String,
      default: "",
    },
    doctorId: {
      type: ObjectId,
      default: null,
    },
    doctorName: {
      type: String,
      default: "",
    },
    patientId: {
      type: ObjectId,
      required: true,
    },
    patientName: {
      type: String,
      default: "",
    },
    mobile: {
      type: String,
      default: "",
    },
    visitId: {
      type: ObjectId,
      default: null,
    },
    visitDate: {
      type: String,
      default: "",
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
    totalPayableAmt: {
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
    transactionType: {
      type: String,
      enum: [...Object.values(transactionType)],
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
    createdById: {
      type: ObjectId,
      default: null,
    },
    createdByName: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

const searchKeys = ["patientName", "mobile"];
module.exports = mongoose.model("Ledger", LedgerSchema);
module.exports.searchKeys = searchKeys;
