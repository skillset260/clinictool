const logger = require("../../../../config/logger");
const httpStatus = require("http-status");
const ApiError = require("../../../../utilities/apiErrorUtils");
const clinicService = require("./service.clinic");
const organizationService = require("../organization/service.organization");
const { searchKeys } = require("./schema.clinic");
const { errorRes } = require("../../../../utilities/resError");
const setIdHeaders = require("../../helper/setIdHeaders");
const { buildMatchQuery } = require("../../helper/queryHelper");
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
const { afterLoginRedirectTo } = require("../../helper/authenticationHelper");
const { getCountryById } = require("../country/helper.country");

//add start
exports.add = async (req, res) => {
  try {
    let { organizationId, clinicName, mobile, email, address } = req.body;

    if (req.userData.userType !== userEnum.superAdmin) {
      organizationId = req.userData.organizationId;
    }

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.clinic, actionType.add);

    /**
     * check duplicate exist
     */
    let dataExist = await clinicService.getOneByMultiField({
      organizationId: new mongoose.Types.ObjectId(organizationId),
      clinicName: clinicName,
      address: address,
      mobile: mobile,
    });
    if (dataExist) {
      throw new ApiError(httpStatus.OK, "Clinic already exist.");
    }

    /**
     * check organization exist
     */
    let organizationExist = await organizationService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(organizationId),
    });
    if (!organizationExist) {
      throw new ApiError(httpStatus.OK, "Organization does not exist.");
    }

    /**
     * Get country dial code
     */
    const country = await getCountryById(address?.countryId);
    const mobileWithCode = `${country.dial_code}${mobile}`;
    req.body["mobileWithCode"] = mobileWithCode;
    req.body["address.country"] = country.name;
    req.body["organizationId"] = organizationId;
    req.body["organizationName"] = organizationExist.name;

    //------------------create data-------------------
    let dataCreated = await clinicService.createNewData({ ...req.body });
    if (!dataCreated) {
      throw new ApiError(httpStatus.OK, "Something went wrong.");
    }

    const redirectResult = await afterLoginRedirectTo(organizationId);
    setIdHeaders(res, dataCreated, "clinic");
    if (dataCreated?.address?._id) {
      res.set("x-address-id", dataCreated.address._id.toString());
    }
    return res.status(httpStatus.OK).send({
      message: `Clinic added successfully.`,
      data: dataCreated,
      redirectTo: redirectResult.redirectTo || "",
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
    let { organizationId, clinicName, mobile, address } = req.body;

    let idToBeSearch = req.params.id;

    if (req.userData.userType !== userEnum.superAdmin) {
      organizationId = req.userData.organizationId;
    }

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.clinic, actionType.edit);

    /**
     * check duplicate exist
     */
    let dataExist = await clinicService.getOneByMultiField({
      _id: { $ne: new mongoose.Types.ObjectId(idToBeSearch) },
      organizationId: new mongoose.Types.ObjectId(organizationId),
      clinicName: clinicName,
      address: address,
      mobile: mobile,
    });
    if (dataExist) {
      throw new ApiError(httpStatus.OK, "Clinic already exist.");
    }

    //------------------Find data-------------------
    let datafound = await clinicService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(idToBeSearch),
    });

    if (!datafound) {
      throw new ApiError(httpStatus.OK, `Clinic not found.`);
    }

    /**
     * check organization exist
     */
    let organizationExist = await organizationService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(organizationId),
    });
    if (!organizationExist) {
      throw new ApiError(httpStatus.OK, "Organization does not exist.");
    }

    /**
     * Get country dial code
     */
    const country = await getCountryById(address.countryId);
    const mobileWithCode = `${country.dial_code}${mobile}`;
    req.body["mobileWithCode"] = mobileWithCode;
    req.body["organizationId"] = organizationId;
    req.body["organizationName"] = organizationExist.name;

    if (req.body.address) {
      req.body.address.country = country.name;
    }

    let dataUpdated = await clinicService.getOneAndUpdate(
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
    let finalAggregateQuery = [];
    let matchQuery = {
      $and: [{ isDeleted: false }],
    };

    // Apply clinic filter from header
    if (clinicIdFromHeader) {
      matchQuery.$and.push({
        _id: new mongoose.Types.ObjectId(clinicIdFromHeader),
      });
    }

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.clinic, actionType.list);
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
    let objectIdFileds = ["organizationId"];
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
    let dataFound = await clinicService.aggregateQuery(finalAggregateQuery);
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

    let result = await clinicService.aggregateQuery(finalAggregateQuery);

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
    const clinicIdFromHeader = req.get("x-clinic-id");
    console.log("clinicIdFromHeader", clinicIdFromHeader);
    //if no default query then pass {}
    let matchQuery = {
      $and: [],
      isDeleted: false,
      isActive: true,
    };

    if (clinicIdFromHeader) {
      matchQuery.$and.push({
        _id: new mongoose.Types.ObjectId(clinicIdFromHeader),
      });
    }

    // /**
    //  * check user access
    //  */
    // await checkUserAccess(req, moduleType.clinic, actionType.listAll);

    let additionalQuery = [{ $match: matchQuery }];

    let dataExist = await clinicService.aggregateQuery(additionalQuery);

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
    await checkUserAccess(req, moduleType.clinic, actionType.view);

    let dataExist = await clinicService.aggregateQuery(additionalQuery);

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
    const orgId = req.params.orgid;
    const clinicIdFromHeader = req.get("x-clinic-id");

    await checkUserAccess(req, moduleType.clinic, actionType.list);
    const matchQuery = buildMatchQuery({
      orgId,
      dynamicKey: "_id", // can change dynamically
      dynamicValue: clinicIdFromHeader,
    });

    const pipeline = [{ $match: matchQuery }];

    const dataExist = await clinicService.aggregateQuery(pipeline);

    if (!dataExist || dataExist.length === 0) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }

    return res.status(httpStatus.OK).send({
      message: "Successful.",
      status: true,
      data: dataExist,
      code: "OK",
      issue: null,
    });
  } catch (err) {
    console.log(err);
    let errData = errorRes(err);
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
    await checkUserAccess(req, moduleType.clinic, actionType.delete);

    if (!(await clinicService.getOneByMultiField({ _id }))) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }
    const deleteRefCheck = await checkIdInCollectionsThenDelete(
      collectionArrToMatch,
      "clinicId",
      _id,
    );

    if (deleteRefCheck.status === true) {
      let deleted = await clinicService.getOneAndDelete({ _id });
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
    await checkUserAccess(req, moduleType.clinic, actionType.statusChange);

    let dataExist = await clinicService.getOneByMultiField({ _id });
    if (!dataExist) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }
    let isActive = dataExist.isActive ? false : true;

    let statusChanged = await clinicService.getOneAndUpdate(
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
