const mongoose = require("mongoose");
const { ObjectId } = require("mongodb");

const organizationSchema = new mongoose.Schema(
  {
    name: {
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
    email: {
      type: String,
      required: true,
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

const searchKeys = ["name", "mobile", "email"];
module.exports = mongoose.model("Organization", organizationSchema);
module.exports.searchKeys = searchKeys;
