// model schema starts here
const { ObjectId } = require("mongodb");
const { userEnum } = require("../../../utils/enumUtils");
const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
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
    roleId: {
      type: ObjectId,
      default: null,
    },
    roleName: {
      type: String,
      trim: true,
      default: "",
    },
    name: {
      type: String,
      index: true,
      required: true,
      trim: true,
    },
    mobile: {
      type: String,
      index: true,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      required: true,
      trim: true,
    },
    userType: {
      type: String,
      required: true,
      default: userEnum.admin,
    },
    password: {
      type: String,
      required: true,
    },
    allowedClinics: {
      type: [
        {
          clinicId: {
            type: ObjectId,
            required: true,
          },
          clinicName: {
            type: String,
            required: true,
            trim: true,
          },
          _id: false,
        },
      ],
      default: [],
    },
    isOrganizationAdmin: {
      type: Boolean,
      default: false,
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

const searchKeys = ["name", "mobile", "email", "createdAt"];
module.exports = mongoose.model("Admin", adminSchema);
module.exports.searchKeys = [...searchKeys];

// model schema ends here
