const logger = require("../../../../config/logger");
const httpStatus = require("http-status");
const ApiError = require("../../../../utilities/apiErrorUtils");
const drSpecializationService = require("./service.drSpecialization");
const { errorRes } = require("../../../../utilities/resError");

// get all
exports.getAll = async (req, res) => {
  try {
    const dataFound = await drSpecializationService.findAll();
    if (dataFound.length === 0) {
      throw new ApiError(httpStatus.OK, `No data Found`);
    }
    return res.status(httpStatus.OK).send({
      message: "Data Found",
      data: dataFound[0],
      status: true,
      code: "OK",
      issue: null,
    });
  } catch (err) {
    console.log(err);
    const errData = errorRes(err);
    logger.info(errData.resData);
    const { message, status, data, code, issue } = errData.resData;
    return res
      .status(errData.statusCode)
      .send({ message, status, data, code, issue });
  }
};
