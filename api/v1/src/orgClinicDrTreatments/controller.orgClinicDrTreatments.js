const logger = require("../../../../config/logger");
const httpStatus = require("http-status");
const ApiError = require("../../../../utilities/apiErrorUtils");
const orgClinicDrTreatmentsService = require("./service.orgClinicDrTreatments");
const clinicService = require("../clinic/service.clinic");
const doctorService = require("../doctor/service.doctor");
const treatmentService = require("../treatment/service.treatment");
const { searchKeys } = require("./schema.orgClinicDrTreatments");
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
  userEnum,
} = require("../../../utils/enumUtils");
const { checkUserAccess } = require("../../helper/userAccessHelper");

//add start
exports.add = async (req, res) => {
  try {
    let { clinicId, doctorId, treatmentId } = req.body;

    /**
     * check user access
     */
    await checkUserAccess(
      req,
      moduleType.orgClinicDrTreatments,
      actionType.add,
    );

    /**
     * check duplicate exist
     */
    let dataExist = await orgClinicDrTreatmentsService.getOneByMultiField({
      clinicId: new mongoose.Types.ObjectId(clinicId),
      doctorId: new mongoose.Types.ObjectId(doctorId),
      treatmentId: new mongoose.Types.ObjectId(treatmentId),
    });
    if (dataExist) {
      throw new ApiError(
        httpStatus.OK,
        "Treatment charge already exists for the selected doctor and clinic.",
      );
    }

    /**
     * check clinic exist
     */
    let clinicExist = await clinicService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(clinicId),
    });
    if (!clinicExist) {
      throw new ApiError(httpStatus.OK, "Clinic does not exist.");
    }
    req.body["clinicName"] = clinicExist.clinicName;

    /**
     * check doctor exist
     */
    let doctorExist = await doctorService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(doctorId),
    });
    if (!doctorExist) {
      throw new ApiError(httpStatus.OK, "Doctor does not exist.");
    }
    req.body["doctorName"] = doctorExist.doctorName;

    /**
     * check treatment exist
     */
    let treatmentExist = await treatmentService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(treatmentId),
    });

    if (treatmentList.length !== treatmentIds.length) {
      throw new ApiError(httpStatus.OK, "Some treatments do not exist.");
    }
    req.body["treatmentName"] = treatmentExist.treatmentName;
    req.body["organizationId"] = req.userData.organizationId;
    req.body["organizationName"] = req.userData.organizationName;

    //------------------create data-------------------
    let dataCreated = await orgClinicDrTreatmentsService.createNewData({
      ...req.body,
    });
    if (!dataCreated) {
      throw new ApiError(
        httpStatus.OK,
        "Failed to create the treatment charge for the doctor.",
      );
    }

    return res.status(httpStatus.CREATED).send({
      message: `Treatment charge created successfully.`,
      data: dataCreated,
      status: true,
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

//update start
exports.update = async (req, res) => {
  try {
    let { clinicId, doctorId, treatmentId } = req.body;
    let idToBeSearch = req.params.id;

    /**
     * check user access
     */
    await checkUserAccess(
      req,
      moduleType.orgClinicDrTreatments,
      actionType.edit,
    );

    /**
     * check duplicate exist
     */
    let dataExist = await orgClinicDrTreatmentsService.getOneByMultiField({
      _id: { $ne: new mongoose.Types.ObjectId(idToBeSearch) },
      clinicId: new mongoose.Types.ObjectId(clinicId),
      doctorId: new mongoose.Types.ObjectId(doctorId),
      treatmentId: new mongoose.Types.ObjectId(treatmentId),
    });
    if (dataExist) {
      throw new ApiError(
        httpStatus.OK,
        "Treatment charge already exists for the selected doctor and clinic.",
      );
    }

    //------------------Find data-------------------
    let datafound = await orgClinicDrTreatmentsService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(idToBeSearch),
    });

    if (!datafound) {
      throw new ApiError(httpStatus.OK, `Clinic Doctors not found.`);
    }

    /**
     * check clinic exist
     */
    let clinicExist = await clinicService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(clinicId),
    });
    if (!clinicExist) {
      throw new ApiError(httpStatus.OK, "Clinic does not exist.");
    }
    req.body["clinicName"] = clinicExist.clinicName;

    /**
     * check doctor exist
     */
    let doctorExist = await doctorService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(doctorId),
    });
    if (!doctorExist) {
      throw new ApiError(httpStatus.OK, "Doctor does not exist.");
    }
    req.body["doctorName"] = doctorExist.doctorName;

    /**
     * check treatment exist
     */
    let treatmentExist = await treatmentService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(treatmentId),
    });

    if (treatmentList.length !== treatments.length) {
      throw new ApiError(httpStatus.OK, "Some treatments do not exist.");
    }
    req.body["treatmentName"] = treatmentExist.treatmentName;
    req.body["organizationId"] = req.userData.organizationId;
    req.body["organizationName"] = req.userData.organizationName;

    let dataUpdated = await orgClinicDrTreatmentsService.getOneAndUpdate(
      {
        _id: idToBeSearch,
        isDeleted: false,
      },
      {
        $set: {
          ...req.body,
        },
      },
    );

    if (dataUpdated) {
      return res.status(httpStatus.OK).send({
        message: "Updated successfully.",
        data: dataUpdated,
        status: true,
        code: "OK",
        issue: null,
      });
    } else {
      throw new ApiError(
        httpStatus.NOT_IMPLEMENTED,
        "Failed to create the treatment charge for the doctor.",
      );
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

// all filter pagination api
exports.allFilterPagination = async (req, res) => {
  try {

    const clinicIdFromHeader = req.get("x-clinic-id");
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
     
     // Apply clinic filter from header
    if (clinicIdFromHeader) {
      matchQuery.$and.push({
        clinicId: new mongoose.Types.ObjectId(clinicIdFromHeader),
      });
    }
    /**
     * check user access
     */
    await checkUserAccess(
      req,
      moduleType.orgClinicDrTreatments,
      actionType.list,
    );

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
    let objectIdFileds = ["organizationId", "clinicId"];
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
    let dataFound =
      await orgClinicDrTreatmentsService.aggregateQuery(finalAggregateQuery);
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

    let result =
      await orgClinicDrTreatmentsService.aggregateQuery(finalAggregateQuery);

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
    // await checkUserAccess(
    //   req,
    //   moduleType.orgClinicDrTreatments,
    //   actionType.listAll,
    // );

    let additionalQuery = [{ $match: matchQuery }];

    let dataExist =
      await orgClinicDrTreatmentsService.aggregateQuery(additionalQuery);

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
    await checkUserAccess(
      req,
      moduleType.orgClinicDrTreatments,
      actionType.view,
    );

    let dataExist =
      await orgClinicDrTreatmentsService.aggregateQuery(additionalQuery);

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
    await checkUserAccess(
      req,
      moduleType.orgClinicDrTreatments,
      actionType.list,
    );

    let additionalQuery = [
      {
        $match: {
          organizationId: new mongoose.Types.ObjectId(idToBeSearch),
          isDeleted: false,
        },
      },
    ];

    let dataExist =
      await orgClinicDrTreatmentsService.aggregateQuery(additionalQuery);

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

//single view api by clinicid
exports.getByClinicId = async (req, res) => {
  try {
    //if no default query then pass {}
    //let idToBeSearch = req.params.clinicid;

    const clinicId = req.params.clinicid;
    /**
     * check user access
     */
    await checkUserAccess(
      req,
      moduleType.orgClinicDrTreatments,
      actionType.list,
    );

    let additionalQuery = [
      {
        $match: {
          clinicId: new mongoose.Types.ObjectId(clinicId),
          isDeleted: false,
        },
      },
    ];

    let dataExist =
      await orgClinicDrTreatmentsService.aggregateQuery(additionalQuery);

    if (!dataExist) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    } else {
      return res.status(httpStatus.OK).send({
        message: dataExist.length >0 ? "Successfull.":"No records found.",
        status: true,
        count: dataExist.length,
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
    await checkUserAccess(
      req,
      moduleType.orgClinicDrTreatments,
      actionType.delete,
    );

    if (!(await orgClinicDrTreatmentsService.getOneByMultiField({ _id }))) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }
    const deleteRefCheck = await checkIdInCollectionsThenDelete(
      collectionArrToMatch,
      "orgClinicDrTreatmentsId",
      _id,
    );

    if (deleteRefCheck.status === true) {
      let deleted = await orgClinicDrTreatmentsService.getOneAndDelete({ _id });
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
    await checkUserAccess(
      req,
      moduleType.orgClinicDrTreatments,
      actionType.statusChange,
    );

    let dataExist = await orgClinicDrTreatmentsService.getOneByMultiField({
      _id,
    });
    if (!dataExist) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }
    let isActive = dataExist.isActive ? false : true;

    let statusChanged = await orgClinicDrTreatmentsService.getOneAndUpdate(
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
