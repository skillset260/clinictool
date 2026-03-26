const httpStatus = require("http-status");
const mongoose = require("mongoose");
const ApiError = require("../../../../utilities/apiErrorUtils");
const ledgerService = require("./service.ledger");
const patientService = require("../patient/service.patient");
const visitService = require("../visit/service.visit");

const createledger = async (req, ledgerDetails) => {
  try {
    const ledgerLog = await ledgerService.createNewData({
      ...ledgerDetails,
      createdById: req.userData.Id,
      createdByName: req.userData.name,
    });

    if (!ledgerLog) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Unable to create ledger.");
    }

    const patientId = ledgerLog.patientId;

    let updateQuery = {};

    if (ledgerLog.visitId && ledgerLog.visitId !== null) {
      const patientData = await patientService.getOneByMultiField({
        _id: patientId,
      });

      const newDue = Math.max(
        0,
        Number(patientData?.dueAmt || 0) + Number(ledgerLog.dueAmt || 0),
      );

      updateQuery = {
        $set: {
          dueAmt: newDue,
          dueDate: ledgerLog.dueDate || "",
        },
      };
    } else {
      updateQuery = {
        $set: {
          dueAmt: Number(ledgerLog.dueAmt || 0),
          dueDate: ledgerLog.dueDate || "",
        },
      };
    }

    await patientService.getByIdAndUpdate(patientId, updateQuery);

    return ledgerLog;
  } catch (err) {
    console.log(err);
    throw err;
  }
};
module.exports = { createledger };
