const logger = require("../../../../config/logger");
const httpStatus = require("http-status");
const ApiError = require("../../../../utilities/apiErrorUtils");
const visitService = require("./service.visit");
const appointmentService = require("../appointment/service.appointment");
const { addfollowup } = require("../followup/helper.followup");
const { searchKeys } = require("./schema.visit");
const { errorRes } = require("../../../../utilities/resError");
const mongoose = require("mongoose");
const {
  getSearchQuery,
  checkInvalidParams,
  getRangeQuery,
  getFilterQuery,
  getDateFilterQuery,
  getLimitAndTotalCount,
  getOrderByAndItsValue,
  getOrgFilter,
} = require("../../helper/paginationFilterHelper");
const {
  checkIdInCollectionsThenDelete,
  collectionArrToMatch,
} = require("../../helper/dependencyDeleteHelper");
const {
  moduleType,
  actionType,
  visitStatus,
} = require("../../../utils/enumUtils");
const { checkUserAccess } = require("../../helper/userAccessHelper");
const { validateAndCreateMasterData } = require("./helper.visit");
const { createVisitFlow } = require("../visitFlow/helper.visitFlow");

//add start
exports.add = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.visit, actionType.add);

    /**
     * check appointment exist
     */
    const appointmentExist = await appointmentService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(appointmentId),
      isDeleted: false,
    });

    if (!appointmentExist) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Appointment not found.");
    }

    let {
      clinicId,
      clinicName,
      doctorId,
      doctorName,
      patientId,
      patientName,
      mobile,
      dob,
      age,
      gender,
      opdNumber,
    } = appointmentExist;
    let { organizationId, organizationName } = req.userData;

    const visitPayload = {
      ...req.body,
      organizationId,
      organizationName,
      clinicId,
      clinicName,
      doctorId,
      doctorName,
      patientId,
      patientName,
      mobile,
      dob,
      age,
      gender,
      opdNumber,
      createdById: req.userData.Id,
      createdByName: req.userData.name,
    };

    const visitData = await visitService.createNewData(visitPayload);
    if (!visitData) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Unable to create visit.");
    }

    await createVisitFlow(req, visitData);

    return res.status(httpStatus.CREATED).send({
      message: "Visit started successfully.",
      data: visitData,
      code: "CREATED",
      status: true,
      issue: null,
    });
  } catch (err) {
    console.log(err);
    const errData = errorRes(err);
    logger.error(errData.resData);
    return res.status(errData.statusCode).send(errData.resData);
  }
};

//update start
exports.update = async (req, res) => {
  try {
    const visitId = req.params.id;
    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.visit, actionType.edit);

    /**
     * check visit
     */
    const visitExist = await visitService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(visitId),
      isDeleted: false,
    });
    if (!visitExist) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Visit not found.");
    }

    if (visitExist.visitStatus === visitStatus.completed) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Visit already completed.");
    }

    /**
     * add modules if not exist
     */
    await validateAndCreateMasterData(req);

    /**
     * calculate total treatment charge if treatments are coming in request
     */
    let totalTreatmentCharge = 0;

    if (req.body.treatments && req.body.treatments.length > 0) {
      totalTreatmentCharge = req.body.treatments.reduce((sum, treatment) => {
        return sum + (treatment.chargeAmount || 0);
      }, 0);
    }

    req.body.totalTreatmentCharge = totalTreatmentCharge;

    const visitUpdated = await visitService.getOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(visitId) },
      { $set: { ...req.body } },
    );

    if (!visitUpdated) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Unable to update visit.");
    }

    await createVisitFlow(req, visitUpdated);

    return res.status(httpStatus.OK).send({
      message: "Updated successfully.",
      data: visitUpdated,
      code: "OK",
      status: true,
      issue: null,
    });
  } catch (err) {
    console.log(err);
    const errData = errorRes(err);
    logger.error(errData.resData);
    return res.status(errData.statusCode).send(errData.resData);
  }
};

//complete status start
exports.completeVisit = async (req, res) => {
  try {
    const visitId = req.params.id;

    const visitExist = await visitService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(visitId),
      isDeleted: false,
    });

    if (!visitExist) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Visit not found.");
    }

    if (visitExist.visitStatus === visitStatus.completed) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Visit already completed.");
    }

    let updateVisit = await visitService.getOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(visitId) },
      { $set: { visitStatus: visitStatus.completed } },
    );

    if (!updateVisit) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Something went wrong.");
    }
    await createVisitFlow(req, updateVisit);

    /*
     * if followupdate is coming then create followup entry for this visit
     */
    let {
      organizationId,
      organizationName,
      clinicId,
      clinicName,
      doctorId,
      doctorName,
      patientId,
      patientName,
      mobile,
      age,
      gender,
      opdNumber,
      dob,
      nextFollowUpDate,
    } = visitExist;
    if (nextFollowUpDate !== "") {
      await addfollowup({
        visitId,
        organizationId: organizationId,
        organizationName: organizationName,
        clinicId: clinicId,
        clinicName: clinicName,
        doctorId: doctorId,
        doctorName: doctorName,
        patientId: patientId,
        patientName: patientName,
        mobile: mobile,
        age: age,
        gender: gender,
        opdNumber: opdNumber,
        dob: dob,
        nextFollowUpDate: nextFollowUpDate,
        nextFollowupRequired: true,
        followupById: req.userData.Id,
        followupByName: req.userData.name,
      });
    }

    return res.status(httpStatus.OK).send({
      message: "Visit completed successfully.",
      data: null,
      code: "OK",
      status: true,
      issue: null,
    });
  } catch (err) {
    console.log(err);
    const errData = errorRes(err);
    logger.error(errData.resData);
    return res.status(errData.statusCode).send(errData.resData);
  }
};

// all filter pagination api
exports.allFilterPagination = async (req, res) => {
  try {
    var dateFilter = req.body.dateFilter;
    let searchValue = req.body.searchValue;
    let searchIn = req.body.params;
    let filterBy = req.body.filterBy;
    let rangeFilterBy = req.body.rangeFilterBy;
    let isPaginationRequired = req.body.isPaginationRequired
      ? req.body.isPaginationRequired
      : true;
    let finalAggregateQuery = [];
    let matchQuery = {
      $and: [{ isDeleted: false }],
    };

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.visit, actionType.list);

    /**
     * Organization filter apply
     */
    const orgFilter = getOrgFilter(req);

    if (Object.keys(orgFilter).length) {
      matchQuery.$and.push(orgFilter);
    }

    let { orderBy, orderByValue } = getOrderByAndItsValue(
      req.body.orderBy,
      req.body.orderByValue,
    );

    //----------------------------

    /**
     * check search keys valid
     **/

    let searchQueryCheck = checkInvalidParams(searchIn, searchKeys);

    if (searchQueryCheck && !searchQueryCheck.status) {
      return res.status(httpStatus.OK).send({
        ...searchQueryCheck,
      });
    }
    /**
     * get searchQuery
     */
    const searchQuery = getSearchQuery(searchIn, searchKeys, searchValue);
    if (searchQuery && searchQuery.length) {
      matchQuery.$and.push({ $or: searchQuery });
    }
    //----------------------------
    /**
     * get range filter query
     */
    const rangeQuery = getRangeQuery(rangeFilterBy);
    if (rangeQuery && rangeQuery.length) {
      matchQuery.$and.push(...rangeQuery);
    }

    //----------------------------
    /**
     * get filter query
     */
    let booleanFields = ["isActive"];
    let numberFileds = [];
    let objectIdFileds = ["organizationId", "patientId"];
    let withoutRegexFields = [];

    const filterQuery = getFilterQuery(
      filterBy,
      booleanFields,
      numberFileds,
      objectIdFileds,
      withoutRegexFields,
    );
    if (filterQuery && filterQuery.length) {
      matchQuery.$and.push(...filterQuery);
    }
    //----------------------------
    //calander filter
    /**
     * ToDo : for date filter
     */

    let allowedDateFiletrKeys = ["createdAt", "updatedAt"];

    const datefilterQuery = await getDateFilterQuery(
      dateFilter,
      allowedDateFiletrKeys,
    );
    if (datefilterQuery && datefilterQuery.length) {
      matchQuery.$and.push(...datefilterQuery);
    }

    //calander filter
    //----------------------------

    /**
     * for lookups , project , addfields or group in aggregate pipeline form dynamic quer in additionalQuery array
     */
    let additionalQuery = [];

    if (additionalQuery.length) {
      finalAggregateQuery.push(...additionalQuery);
    }

    finalAggregateQuery.push({
      $match: matchQuery,
    });

    //-----------------------------------
    let dataFound = await visitService.aggregateQuery(finalAggregateQuery);
    if (dataFound.length === 0) {
      throw new ApiError(httpStatus.OK, `No data Found`);
    }

    let { limit, page, totalData, skip, totalpages } =
      await getLimitAndTotalCount(
        req.body.limit,
        req.body.page,
        dataFound.length,
        req.body.isPaginationRequired,
      );

    finalAggregateQuery.push({ $sort: { [orderBy]: parseInt(orderByValue) } });
    if (isPaginationRequired) {
      finalAggregateQuery.push({ $skip: skip });
      finalAggregateQuery.push({ $limit: limit });
    }

    let result = await visitService.aggregateQuery(finalAggregateQuery);

    if (result?.length) {
      return res.status(httpStatus.OK).send({
        data: result,
        totalPage: totalpages,
        status: true,
        currentPage: page,
        totalItem: totalData,
        pageSize: limit,
        message: "Data Found",
        code: "OK",
        issue: null,
      });
    } else {
      throw new ApiError(httpStatus.OK, `No data Found`);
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

//get api
exports.get = async (req, res) => {
  try {
    //if no default query then pass {}
    let matchQuery = {
      isDeleted: false,
      isActive: true,
    };

    // /**
    //  * check user access
    //  */
    // await checkUserAccess(req, moduleType.visit, actionType.listAll);

    let additionalQuery = [{ $match: matchQuery }];

    let dataExist = await visitService.aggregateQuery(additionalQuery);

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

//single view api
exports.getById = async (req, res) => {
  try {
    //if no default query then pass {}
    let idToBeSearch = req.params.id;

    let additionalQuery = [
      {
        $match: {
          _id: new mongoose.Types.ObjectId(idToBeSearch),
          isDeleted: false,
        },
      },
    ];

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.visit, actionType.view);

    let dataExist = await visitService.aggregateQuery(additionalQuery);

    if (!dataExist) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    } else {
      return res.status(httpStatus.OK).send({
        message: "Successfull.",
        status: true,
        data: dataExist[0],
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

//single view api by orgid
exports.getByOrgId = async (req, res) => {
  try {
    //if no default query then pass {}
    let idToBeSearch = req.params.orgid;

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.visit, actionType.list);

    let additionalQuery = [
      {
        $match: {
          organizationId: new mongoose.Types.ObjectId(idToBeSearch),
          isDeleted: false,
        },
      },
    ];

    let dataExist = await visitService.aggregateQuery(additionalQuery);

    if (!dataExist) {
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
    let _id = req.params.id;

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.visit, actionType.delete);

    if (!(await visitService.getOneByMultiField({ _id }))) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }
    const deleteRefCheck = await checkIdInCollectionsThenDelete(
      collectionArrToMatch,
      "visitId",
      _id,
    );

    if (deleteRefCheck.status === true) {
      let deleted = await visitService.getOneAndDelete({ _id });
      if (!deleted) {
        throw new ApiError(httpStatus.OK, "Some thing went wrong.");
      }
    }
    return res.status(httpStatus.OK).send({
      message: deleteRefCheck.message,
      status: deleteRefCheck.status,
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

//statusChange
exports.statusChange = async (req, res) => {
  try {
    let _id = req.params.id;

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.visit, actionType.statusChange);

    let dataExist = await visitService.getOneByMultiField({
      _id,
    });
    if (!dataExist) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }
    let isActive = dataExist.isActive ? false : true;

    let statusChanged = await visitService.getOneAndUpdate(
      { _id },
      { isActive },
    );
    if (!statusChanged) {
      throw new ApiError(httpStatus.OK, "Some thing went wrong.");
    }

    return res.status(httpStatus.OK).send({
      message: "Successfull.",
      status: true,
      data: statusChanged,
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
