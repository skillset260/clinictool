const mongoose = require("mongoose");

const countrySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    dial_code: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      require: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const searchKeys = ["name", "createdAt"];
module.exports = mongoose.model("Country", countrySchema);
module.exports.searchKeys = [...searchKeys];
