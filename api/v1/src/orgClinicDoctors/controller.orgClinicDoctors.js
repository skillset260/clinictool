const logger = require("../../../../config/logger");
const httpStatus = require("http-status");
const ApiError = require("../../../../utilities/apiErrorUtils");
const orgClinicDoctorsService = require("./service.orgClinicDoctors");
const clinicService = require("../clinic/service.clinic");
const doctorService = require("../doctor/service.doctor");
const { searchKeys } = require("./schema.orgClinicDoctors");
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
    let { clinicId, doctorId } = req.body;

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.orgClinicDoctors, actionType.add);

    /**
     * check duplicate exist
     */
    let dataExist = await orgClinicDoctorsService.getOneByMultiField({
      clinicId: new mongoose.Types.ObjectId(clinicId),
      doctorId: new mongoose.Types.ObjectId(doctorId),
    });
    if (dataExist) {
      throw new ApiError(
        httpStatus.OK,
        "Doctor already assigned to this clinic.",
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
    req.body["organizationId"] = req.userData.organizationId;
    req.body["organizationName"] = req.userData.organizationName;

    //------------------create data-------------------
    let dataCreated = await orgClinicDoctorsService.createNewData({
      ...req.body,
    });
    if (!dataCreated) {
      throw new ApiError(httpStatus.OK, "Failed to assign doctor to clinic.");
    }

    return res.status(httpStatus.OK).send({
      message: `Doctor successfully assigned to the clinic.`,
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
    let { clinicId, doctorId } = req.body;
    let idToBeSearch = req.params.id;

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.orgClinicDoctors, actionType.edit);

    /**
     * check duplicate exist
     */
    let dataExist = await orgClinicDoctorsService.getOneByMultiField({
      _id: { $ne: new mongoose.Types.ObjectId(idToBeSearch) },
      clinicId: new mongoose.Types.ObjectId(clinicId),
      doctorId: new mongoose.Types.ObjectId(doctorId),
    });
    if (dataExist) {
      throw new ApiError(
        httpStatus.OK,
        "Doctor already assigned to this clinic.",
      );
    }

    //------------------Find data-------------------
    let datafound = await orgClinicDoctorsService.getOneByMultiField({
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
    req.body["organizationId"] = req.userData.organizationId;
    req.body["organizationName"] = req.userData.organizationName;

    let dataUpdated = await orgClinicDoctorsService.getOneAndUpdate(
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
      throw new ApiError(httpStatus.NOT_IMPLEMENTED, `Something went wrong.`);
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

    let finalAggregateQuery = [];
    let matchQuery = {
      $and: [{ isDeleted: false }],
    };

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.orgClinicDoctors, actionType.list);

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
    // ----------------------------
    // Aggregation pipeline
    // ----------------------------
    const finalAggregateQuery = [
      { $match: matchQuery },
    ];

    //calander filter
    //----------------------------

    /**
     * for lookups , project , addfields or group in aggregate pipeline form dynamic quer in additionalQuery array
     */
    let additionalQuery = [];

    if (additionalQuery.length) {
      finalAggregateQuery.push(...additionalQuery);
    }
  //sorting
    finalAggregateQuery.push({
      $match: matchQuery,
    });

    //-----------------------------------
    let dataFound =
      await orgClinicDoctorsService.aggregateQuery(finalAggregateQuery);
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
      await orgClinicDoctorsService.aggregateQuery(finalAggregateQuery);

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
    // await checkUserAccess(req, moduleType.orgClinicDoctors, actionType.listAll);

    let additionalQuery = [{ $match: matchQuery }];

    let dataExist =
      await orgClinicDoctorsService.aggregateQuery(additionalQuery);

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
    await checkUserAccess(req, moduleType.orgClinicDoctors, actionType.view);

    let dataExist =
      await orgClinicDoctorsService.aggregateQuery(additionalQuery);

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
    await checkUserAccess(req, moduleType.orgClinicDoctors, actionType.list);

    let additionalQuery = [
      {
        $match: {
          organizationId: new mongoose.Types.ObjectId(idToBeSearch),
          isDeleted: false,
        },
      },
    ];

    let dataExist =
      await orgClinicDoctorsService.aggregateQuery(additionalQuery);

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
    await checkUserAccess(req, moduleType.orgClinicDoctors, actionType.delete);

    if (!(await orgClinicDoctorsService.getOneByMultiField({ _id }))) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }
    const deleteRefCheck = await checkIdInCollectionsThenDelete(
      collectionArrToMatch,
      "orgClinicDoctorsId",
      _id,
    );

    if (deleteRefCheck.status === true) {
      let deleted = await orgClinicDoctorsService.getOneAndDelete({ _id });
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
      moduleType.orgClinicDoctors,
      actionType.statusChange,
    );

    let dataExist = await orgClinicDoctorsService.getOneByMultiField({ _id });
    if (!dataExist) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }
    let isActive = dataExist.isActive ? false : true;

    let statusChanged = await orgClinicDoctorsService.getOneAndUpdate(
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
