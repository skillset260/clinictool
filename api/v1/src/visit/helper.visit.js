const httpStatus = require("http-status");
const mongoose = require("mongoose");
const ApiError = require("../../../../utilities/apiErrorUtils");
const complaintService = require("../complaint/service.complaint");
const diagnosisService = require("../diagnosis/service.diagnosis");
const medicationService = require("../medication/service.medication");
const investigationService = require("../investigation/service.investigation");
const vitalsService = require("../vitals/service.vitals");
const guidelineService = require("../guidelines/service.guidelines");
const { discountType } = require("../../../utils/enumUtils");

/**
 * validate and create master data for complaints, diagnosis, medications, vitals, investigations, and guidelines
 */
exports.validateAndCreateMasterData = async (req) => {
  try {
    const {
      complaints = [],
      diagnosis = [],
      medications = [],
      vitals = [],
      investigations = [],
      guidelines = [],
    } = req.body;

    // Function
    const checkAndInsert = async (
      service,
      dataArray,
      requestField,
      dbField,
    ) => {
      for (const item of dataArray) {
        const value = item[requestField];
        if (!value) continue;

        // Dynamic field query
        const query = {
          [dbField]: value,
          isDeleted: false,
        };

        const exists = await service.getOneByMultiField(query);

        if (!exists) {
          await service.createNewData({
            [dbField]: value,
            organizationId: req.userData.Id,
            organizationName: req.userData.name,
          });
        }
      }
    };

    // ================= MODULE CALLS =================
    await checkAndInsert(complaintService, complaints, "complaintName", "name");

    await checkAndInsert(diagnosisService, diagnosis, "diagnosisName", "name");

    await checkAndInsert(
      medicationService,
      medications,
      "medicationName",
      "name",
    );

    await checkAndInsert(vitalsService, vitals, "vitalName", "name");

    await checkAndInsert(
      investigationService,
      investigations,
      "investigationName",
      "investigationName",
    );

    await checkAndInsert(
      guidelineService,
      guidelines,
      "guidelineName",
      "guidelineName",
    );

    return true;
  } catch (err) {
    console.log(err);
    return true;
  }
};

/**
 * calculate discount amount
 */
exports.calculateDiscount = (baseAmount, disType, disValue) => {
  if (!baseAmount || baseAmount <= 0) return 0;

  if (
    disType === discountType.none ||
    disValue === undefined ||
    disValue === null ||
    disValue === "" ||
    disValue === 0 ||
    disValue === "0"
  ) {
    return 0;
  }

  let value =
    typeof disValue === "string" ? disValue.trim().replace("%", "") : disValue;

  value = parseFloat(value);

  if (isNaN(value) || value < 0) {
    throw new Error("Invalid discount value.");
  }

  if (disType === discountType.percentage) {
    if (value > 100) {
      throw new Error("Invalid percentage discount value. Must be <= 100.");
    }
    return (baseAmount * value) / 100;
  }

  if (disType === discountType.flat) {
    return value;
  }
  return 0;
};
