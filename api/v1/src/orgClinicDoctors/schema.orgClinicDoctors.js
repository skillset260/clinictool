const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");
const { dayOfWeek } = require("../../../utils/enumUtils");

const orgClinicDoctorsSchema = new mongoose.Schema(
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
    clinicId: {
      type: ObjectId,
      required: true,
      index: true,
    },
    clinicName: {
      type: String,
      required: true,
    },
    doctorId: {
      type: ObjectId,
      required: true,
      index: true,
    },
    doctorName: {
      type: String,
      required: true,
    },
    visitingSchedule: {
      type: [
        {
          day: {
            type: String,
            enum: [...Object.values(dayOfWeek)],
            required: true,
          },
          slots: [
            {
              startTime: {
                type: String, // "10:00"
                required: true,
              },
              endTime: {
                type: String, // "14:00"
                required: true,
              },
              slotSize: {
                type: Number, // in minutes (e.g. 15, 20, 30)
                required: true,
                min: 1,
              },
              patientPerSlot: {
                type: Number,
                required: true,
                min: 1,
              },
              _id: false,
            },
          ],
          _id: false,
        },
      ],
      default: [],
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

const searchKeys = ["clinicName", "doctorName"];
module.exports = mongoose.model("orgClinicDoctors", orgClinicDoctorsSchema);
module.exports.searchKeys = searchKeys;
