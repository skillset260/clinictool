const logger = require("../../../../config/logger");
const httpStatus = require("http-status");
const ApiError = require("../../../../utilities/apiErrorUtils");
const patientService = require("./service.patient");
const visitService = require("../visit/service.visit");
const { searchKeys } = require("./schema.patient");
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
const { checkUserAccess } = require("../../helper/userAccessHelper");
const {
  moduleType,
  actionType,
  transactionType,
} = require("../../../utils/enumUtils");
const { getCountryById } = require("../country/helper.country");
const { calculateAge } = require("../appointment/helper.appointment");
const cacheHelper = require("../../helper/cacheHelper");
const { createledger } = require("../ledger/helper.ledger");
const { calculateDiscount } = require("../visit/helper.visit");

//add start
exports.add = async (req, res) => {
  try {
    let { firstName, lastName, mobile, address, age, dob } = req.body;

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.patient, actionType.add);

    /**
     * Get country dial code
     */
    if (address.countryId) {
      const country = await getCountryById(address.countryId);
      const mobileWithCode = `${country.dial_code}${mobile}`;
      req.body["mobileWithCode"] = mobileWithCode;
      req.body["address.country"] = country.name;
    }

    /**
     * check dob and get age
     */
    if (dob !== "") {
      req.body.age = await calculateAge(dob);
    }

    req.body["createdById"] = req.userData.Id;
    req.body["createdByName"] = req.userData.name;
    req.body["organizationId"] = req.userData.organizationId;
    req.body["organizationName"] = req.userData.organizationName;

    // Create patient
    let dataCreated = await patientService.createNewData({ ...req.body });
    if (!dataCreated) {
      throw new ApiError(httpStatus.NOT_IMPLEMENTED, `Something went wrong.`);
    }

    return res.status(httpStatus.CREATED).send({
      message: `Patient added successfully!`,
      data: dataCreated,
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

//update start
exports.update = async (req, res) => {
  try {
    let { firstName, lastName, mobile, address, age, dob } = req.body;

    let idToBeSearch = req.params.id;

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.patient, actionType.edit);

    //------------------Find data-------------------
    let datafound = await patientService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(idToBeSearch),
    });

    if (!datafound) {
      throw new ApiError(httpStatus.OK, `Patient not found.`);
    }

    /**
     * Get country dial code
     */
    if (address.countryId) {
      const country = await getCountryById(address.countryId);
      const mobileWithCode = `${country.dial_code}${mobile}`;
      req.body["mobileWithCode"] = mobileWithCode;

      if (req.body.address) {
        req.body.address.country = country.name;
      }
    }

    /**
     * check dob and get age
     */
    if (dob !== "") {
      req.body.age = await calculateAge(dob);
    }

    let dataUpdated = await patientService.getOneAndUpdate(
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
    await checkUserAccess(req, moduleType.patient, actionType.list);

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
    let dataFound = await patientService.aggregateQuery(finalAggregateQuery);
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

    let result = await patientService.aggregateQuery(finalAggregateQuery);

    if (result?.length) {
      let setToCache = await cacheHelper.setHashToRedis("Patient", req, {
        message: "Data Found.",
        status: true,
        data: result,
      });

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
    // await checkUserAccess(req, moduleType.patient, actionType.view);

    let additionalQuery = [{ $match: matchQuery }];

    let dataExist = await patientService.aggregateQuery(additionalQuery);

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

// //single view api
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
    await checkUserAccess(req, moduleType.patient, actionType.view);

    let dataExist = await patientService.aggregateQuery(additionalQuery);

    if (!dataExist || dataExist.length === 0) {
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
    await checkUserAccess(req, moduleType.patient, actionType.list);

    let additionalQuery = [
      {
        $match: {
          organizationId: new mongoose.Types.ObjectId(idToBeSearch),
          isDeleted: false,
        },
      },
    ];

    let dataExist = await patientService.aggregateQuery(additionalQuery);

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
    await checkUserAccess(req, moduleType.patient, actionType.delete);

    if (!(await patientService.getOneByMultiField({ _id }))) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }
    const deleteRefCheck = await checkIdInCollectionsThenDelete(
      collectionArrToMatch,
      "patientId",
      _id,
    );

    if (deleteRefCheck.status === true) {
      let deleted = await patientService.getOneAndDelete({ _id });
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
    await checkUserAccess(req, moduleType.patient, actionType.statusChange);

    let dataExist = await patientService.getOneByMultiField({ _id });
    if (!dataExist) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }
    let isActive = dataExist.isActive ? false : true;

    let statusChanged = await patientService.getOneAndUpdate(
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

// all dues api
exports.getAllDues = async (req, res) => {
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
      $and: [{ isDeleted: false }, { dueAmt: { $exists: true, $ne: 0 } }],
    };

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.patient, actionType.list);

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
    let booleanFields = [];
    let numberFileds = [];
    let objectIdFields = ["patientId"];
    let withoutRegexFields = [];

    const filterQuery = getFilterQuery(
      filterBy,
      booleanFields,
      numberFileds,
      objectIdFields,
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
    let additionalQuery = [
      {
        $project: {
          _id: 0,
          patientId: "$_id",
          firstName: 1,
          lastName: 1,
          mobile: 1,
          dueAmt: 1,
          dueDate: 1,
        },
      },
    ];

    finalAggregateQuery.push({
      $match: matchQuery,
    });

    if (additionalQuery.length) {
      finalAggregateQuery.push(...additionalQuery);
    }
    //-----------------------------------
    let dataFound = await patientService.aggregateQuery(finalAggregateQuery);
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

    let result = await patientService.aggregateQuery(finalAggregateQuery);
    if (result.length) {
      return res.status(200).send({
        data: result,
        totalPage: totalpages,
        status: true,
        currentPage: page,
        totalItem: totalData,
        pageSize: limit,
        message: "Data Found",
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

//payment in
exports.updatePayment = async (req, res) => {
  try {
    const {
      visitId,
      patientId,
      discountType,
      discountValue,
      dueDate,
      receivedAmount,
      paymentMode,
      txnDate,
    } = req.body;

    await checkUserAccess(req, moduleType.visit, actionType.edit);

    const receivedAmt = Number(receivedAmount || 0);

    if (isNaN(receivedAmt) || receivedAmt <= 0) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Received amount must be a valid number.",
      );
    }

    let ledgerPayload = {};
    let responseData = {};

    /**
     * =================================
     * VISIT PAYMENT
     * =================================
     */
    if (visitId) {
      const visitData = await visitService.getOneByMultiField({
        _id: new mongoose.Types.ObjectId(visitId),
        isDeleted: false,
      });

      if (!visitData) {
        throw new ApiError(httpStatus.BAD_REQUEST, "Visit not found.");
      }

      const discountAmt = calculateDiscount(
        visitData.totalTreatmentCharge,
        discountType,
        discountValue,
      );

      const amtAfterDiscount = visitData.totalTreatmentCharge - discountAmt;

      const totalReceived = Number(visitData.receivedAmt || 0) + receivedAmt;

      if (totalReceived > amtAfterDiscount) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          "Received amount cannot exceed payable amount.",
        );
      }

      const newDue = Math.max(0, amtAfterDiscount - totalReceived);

      const updatedVisit = await visitService.getOneAndUpdate(
        { _id: visitData._id },
        {
          $set: {
            discountType,
            discountValue,
            calculatedDisAmt: discountAmt,
            amtAfterDiscount,
            receivedAmt: totalReceived,
            dueAmt: newDue,
            dueDate: newDue > 0 ? dueDate : "",
            paymentMode,
            txnDate,
          },
        },
        { new: true },
      );

      responseData = updatedVisit;

      ledgerPayload = {
        organizationId: visitData.organizationId,
        organizationName: visitData.organizationName,
        clinicId: visitData.clinicId,
        clinicName: visitData.clinicName,
        doctorId: visitData.doctorId,
        doctorName: visitData.doctorName,
        patientId: visitData.patientId,
        patientName: visitData.patientName,
        mobile: visitData.mobile,
        visitId: visitData._id,
        visitDate: visitData.createdAt,
        totalPayableAmt: visitData.totalTreatmentCharge,
        discountType,
        discountValue,
        calculatedDisAmt: discountAmt,
        amtAfterDiscount,
        receivedAmt,
        dueAmt: newDue,
        dueDate: newDue > 0 ? dueDate : "",
        paymentMode,
        txnDate,
        transactionType: transactionType.debit,
      };
    } else {
      /**
       * =================================
       * DIRECT PATIENT PAYMENT
       * =================================
       */
      if (!patientId) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          "patientId is required when visitId is not provided.",
        );
      }

      const patientData = await patientService.getOneByMultiField({
        _id: new mongoose.Types.ObjectId(patientId),
        isDeleted: false,
      });

      if (!patientData) {
        throw new ApiError(httpStatus.BAD_REQUEST, "Patient not found.");
      }

      if (receivedAmt > Number(patientData.dueAmt || 0)) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          "Received amount cannot exceed patient due.",
        );
      }

      responseData = patientData;

      ledgerPayload = {
        organizationId: patientData.organizationId,
        organizationName: patientData.organizationName,
        patientId: patientData._id,
        patientName: `${patientData.firstName} ${patientData.lastName}`,
        mobile: patientData.mobile,
        receivedAmt,
        paymentMode,
        txnDate,
        dueAmt: patientData.dueAmt - receivedAmount,
        dueDate,
        transactionType: transactionType.credit,
      };
    }

    await createledger(req, ledgerPayload);

    return res.status(httpStatus.OK).send({
      message: "Payment updated successfully.",
      status: true,
      data: responseData,
      code: "OK",
      issue: null,
    });
  } catch (err) {
    console.log(err);

    const errData = errorRes(err);
    logger.info(errData.resData);

    const { message, status, data, code, issue } = errData.resData;

    return res.status(errData.statusCode).send({
      message,
      status,
      data,
      code,
      issue,
    });
  }
};
