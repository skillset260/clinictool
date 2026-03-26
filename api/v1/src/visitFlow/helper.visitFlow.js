const httpStatus = require("http-status");
const mongoose = require("mongoose");
const ApiError = require("../../../../utilities/apiErrorUtils");
const visitFlowService = require("./service.visitFlow");

exports.createVisitFlow = async (req, visitDetails) => {
  try {
    visitDetails = JSON.parse(JSON.stringify(visitDetails));

    let visitId = visitDetails._id;
    delete visitDetails._id;
    let visitLog = await visitFlowService.createNewData({
      ...visitDetails,
      visitId,
      createdById: req.userData.Id,
      createdByName: req.userData.name,
    });

    if (!visitLog) {
      throw new ApiError(httpStatus.OK, "Unable to add visit flow.");
    }
    return visitLog;
  } catch (err) {
    console.log(err);
    throw err;
  }
};
