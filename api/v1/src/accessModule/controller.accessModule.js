const logger = require("../../../../config/logger");
const httpStatus = require("http-status");
const ApiError = require("../../../../utilities/apiErrorUtils");
const accessModuleService = require("./service.accessModule");
const { errorRes } = require("../../../../utilities/resError");
const {
  checkIdInCollectionsThenDelete,
  collectionArrToMatch,
} = require("../../helper/dependencyDeleteHelper");

//-----------------------------------------------------

//add start
exports.add = async (req, res) => {
  try {
    const created = await accessModuleService.createNewData({ ...req.body });

    return res.status(httpStatus.CREATED).send({
      message: "Modules created successfully",
      status: true,
      data: created,
    });
  } catch (err) {
    console.log(err);
    let errData = errorRes(err);
    logger.info(errData.resData);
    let { message, status, data, code, issue } = errData.resData;
    return res
      .status(errData.statusCode)
      .send({ message, status, data, code, issue });
  }
};
//update start
exports.update = async (req, res) => {
  try {
    const id = req.params.id;
    let { module } = req.body;

    // Use the first module item
    const updateData = { ...module[0] };

    // Clean _id from nested moduleAction array if present
    if (Array.isArray(updateData.moduleAction)) {
      updateData.moduleAction = updateData.moduleAction.map(
        ({ _id, ...rest }) => rest,
      );
    }

    // Check if document exists
    const existing = await accessModuleService.getById(id);
    if (!existing) {
      throw new ApiError(httpStatus.NOT_FOUND, "Module not found");
    }

    // Check for unique moduleId and moduleName, excluding current ID
    const uniqueness = await accessModuleService.isExists(
      [
        { moduleId: updateData.moduleId },
        { moduleName: updateData.moduleName },
      ],
      [id],
    );

    if (uniqueness.exists) {
      throw new ApiError(httpStatus.CONFLICT, uniqueness.existsSummary);
    }

    // Perform the update
    const updated = await accessModuleService.getByIdAndUpdate(id, updateData);
    if (!updated) {
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "Update failed. Please try again.",
      );
    }

    return res.status(httpStatus.OK).send({
      message: "Module updated successfully",
      status: true,
      data: updated,
    });
  } catch (err) {
    console.log(err);
    let errData = errorRes(err);
    logger.info(errData.resData);
    let { message, status, data, code, issue } = errData.resData;
    return res
      .status(errData.statusCode)
      .send({ message, status, data, code, issue });
  }
};
//get api
exports.get = async (req, res) => {
  try {
    let matchQuery = {
      isDeleted: false,
      isActive: true,
    };

    let additionalQuery = [{ $match: matchQuery }];

    let dataExist = await accessModuleService.aggregateQuery(additionalQuery);

    if (!dataExist || !dataExist?.length) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    } else {
      return res.status(httpStatus.OK).send({
        message: "Successfull.",
        status: true,
        data: dataExist,
        code: "OK",
        issue: null,
      });
    }
  } catch (err) {
    console.log(err);
    let errData = errorRes(err);
    logger.info(errData.resData);
    let { message, status, data, code, issue } = errData.resData;
    return res
      .status(errData.statusCode)
      .send({ message, status, data, code, issue });
  }
};
//delete api
exports.deleteDocument = async (req, res) => {
  try {
    const _id = req.params.id;

    const exists = await accessModuleService.getOneByMultiField({ _id });
    if (!exists) {
      throw new ApiError(httpStatus.OK, "Module not found");
    }

    // Optional: check for dependent collections before delete
    const deleteRefCheck = await checkIdInCollectionsThenDelete(
      collectionArrToMatch,
      "accessModuleId",
      _id,
    );

    if (deleteRefCheck.status === true) {
      const deleted = await accessModuleService.getOneAndDelete({ _id });
      if (!deleted) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, "Delete failed");
      }
    }

    return res.status(httpStatus.OK).send({
      message: deleteRefCheck.message || "Module deleted successfully",
      status: true,
      data: null,
      code: "OK",
      issue: null,
    });
  } catch (err) {
    console.log(err);
    let errData = errorRes(err);
    logger.info(errData.resData);
    let { message, status, data, code, issue } = errData.resData;
    return res
      .status(errData.statusCode)
      .send({ message, status, data, code, issue });
  }
};
