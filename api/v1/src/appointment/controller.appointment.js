const logger = require("../../../../config/logger");
const httpStatus = require("http-status");
const ApiError = require("../../../../utilities/apiErrorUtils");
const appointmentService = require("./service.appointment");
const orgClinicDrService = require("../orgClinicDoctors/service.orgClinicDoctors");
const visitService = require("../visit/service.visit");
const patientService = require("../patient/service.patient");
const { searchKeys } = require("./schema.appointment");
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
  appointmentStatus,
  appointmentMode,
} = require("../../../utils/enumUtils");
const { checkUserAccess } = require("../../helper/userAccessHelper");
const {
  generateOpdNumber,
  calculateAge,
  validateAppointmentSlot,
  checkSlotAvailability,
} = require("./helper.appointment");
const moment = require("moment");

//add start
exports.add = async (req, res) => {
  try {
    let { clinicId, doctorId, patientId, dob, appointmentDateTime, isWalkIn } =
      req.body;

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.appointment, actionType.add);

    /**
     * check clinic-doctor mapping
     */
    let clinicDrExist = await orgClinicDrService.getOneByMultiField({
      clinicId: new mongoose.Types.ObjectId(clinicId),
      doctorId: new mongoose.Types.ObjectId(doctorId),
      isDeleted: false,
      isActive: true,
    });
    if (!clinicDrExist) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Doctor doesn't exist in this clinic.",
      );
    }

    let { clinicName, doctorName, visitingSchedule } = clinicDrExist;

    req.body.clinicName = clinicName;
    req.body.doctorName = doctorName;
    req.body.organizationId = req.userData.organizationId;
    req.body.organizationName = req.userData.organizationName;
    req.body.createdById = req.userData.Id;
    req.body.createdByName = req.userData.name;

    /**
     * Patient logic
     */
    if (patientId && patientId !== null) {
      let patientExist = await patientService.getOneByMultiField({
        _id: new mongoose.Types.ObjectId(patientId),
      });
      if (!patientExist) {
        throw new ApiError(httpStatus.BAD_REQUEST, "Patient does not exist.");
      }

      req.body.patientName = `${patientExist.firstName} ${patientExist.lastName}`;
      req.body.mobile = patientExist.mobile;
      req.body.age = patientExist.age;
      req.body.dob = patientExist.dob;
      req.body.gender = patientExist.gender;
    } else {
      if (dob !== "") {
        req.body.age = await calculateAge(dob);
      }

      let createPatient = await patientService.createNewData({
        ...req.body,
      });
      req.body.patientId = createPatient._id;
    }

    /**
     * Save AppointmentDateTime
     * Walk-in → slot start time
     * Scheduled → use frontend time
     */
    const { exactSlotStart, exactSlotEnd, appointmentMoment, isOverflow } =
      await validateAppointmentSlot({
        appointmentDateTime,
        visitingSchedule,
        doctorId,
        clinicId,
        isWalkIn,
        appointmentService,
        appointmentStatus,
      });

    req.body.slotStartTime = exactSlotStart;
    req.body.slotEndTime = exactSlotEnd;
    req.body.isOverflow = isOverflow;

    if (isWalkIn) {
      req.body.appointmentDateTime = exactSlotStart;
      req.body.actualCheckInTime = moment.utc().toDate();
      req.body.appointmentMode = appointmentMode.walkIn;
    } else {
      req.body.appointmentDateTime = appointmentMoment.toDate();
      req.body.appointmentMode = appointmentMode.scheduled;
    }

    /**
     * Create appointment
     */
    let dataCreated = await appointmentService.createNewData({
      ...req.body,
    });

    if (!dataCreated) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Failed to create appointment.",
      );
    }

    return res.status(httpStatus.CREATED).send({
      message: `Appointment created successfully.`,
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
    let { clinicId, doctorId, patientId } = req.body;
    let idToBeSearch = req.params.id;

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.appointment, actionType.edit);

    //------------------Find data-------------------
    let datafound = await appointmentService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(idToBeSearch),
    });

    if (!datafound) {
      throw new ApiError(httpStatus.OK, `Appointment not found.`);
    }

    /**
     * check clinic-doctor mapping
     */
    let clinicDrExist = await orgClinicDrService.getOneByMultiField({
      clinicId: new mongoose.Types.ObjectId(clinicId),
      doctorId: new mongoose.Types.ObjectId(doctorId),
      isDeleted: false,
      isActive: true,
    });

    if (!clinicDrExist) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Doctor doesn't exist in this clinic.",
      );
    }

    let { clinicName, doctorName } = clinicDrExist;

    req.body.clinicName = clinicName;
    req.body.doctorName = doctorName;

    /**
     * check patient exist
     */
    if (patientId && patientId !== null) {
      let patientExist = await patientService.getOneByMultiField({
        _id: new mongoose.Types.ObjectId(patientId),
      });
      if (!patientExist) {
        throw new ApiError(httpStatus.OK, "Patient does not exist.");
      }
      req.body["patientName"] =
        `${patientExist.firstName} ${patientExist.lastName}`;
      req.body["mobile"] = patientExist.mobile;
      req.body["age"] = patientExist.age;
      req.body["dob"] = patientExist.dob;
      req.body["gender"] = patientExist.gender;
    }
    req.body["organizationId"] = req.userData.organizationId;
    req.body["organizationName"] = req.userData.organizationName;

    let dataUpdated = await appointmentService.getOneAndUpdate(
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
    await checkUserAccess(req, moduleType.appointment, actionType.list);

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
    let objectIdFileds = [
      "organizationId",
      "clinicId",
      "doctorId",
      "patientId",
    ];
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

    let allowedDateFiletrKeys = [
      "createdAt",
      "updatedAt",
      "appointmentDateTime",
    ];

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
      await appointmentService.aggregateQuery(finalAggregateQuery);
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

    let result = await appointmentService.aggregateQuery(finalAggregateQuery);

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

// get all count api
exports.getCount = async (req, res) => {
  try {
    let { dateFilter, filterBy } = req.body;
    let finalAggregateQuery = [];
    let matchQuery = {
      $and: [{ isDeleted: false }],
    };

    /**
     * Organization filter apply
     */
    const orgFilter = getOrgFilter(req);

    if (Object.keys(orgFilter).length) {
      matchQuery.$and.push(orgFilter);
    }

    //----------------------------
    /**
     * get filter query
     */
    let booleanFields = ["isActive"];
    let numberFileds = [];
    let objectIdFileds = ["organizationId", "clinicId", "doctorId"];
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

    /**
     * ToDo : for date filter
     */

    let allowedDateFiletrKeys = [
      "createdAt",
      "updatedAt",
      "appointmentDateTime",
    ];

    const datefilterQuery = await getDateFilterQuery(
      dateFilter,
      allowedDateFiletrKeys,
    );
    if (datefilterQuery && datefilterQuery.length) {
      matchQuery.$and.push(...datefilterQuery);
    }

    // First match stage
    finalAggregateQuery.push({
      $match: matchQuery,
    });

    // Group by date (appointmentDateTime)
    finalAggregateQuery.push({
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$appointmentDateTime",
          },
        },
        totalCount: { $sum: 1 },
        arrivedCount: {
          $sum: {
            $cond: [{ $eq: ["$status", appointmentStatus.arrived] }, 1, 0],
          },
        },
        pendingCount: {
          $sum: {
            $cond: [{ $eq: ["$status", appointmentStatus.booked] }, 1, 0],
          },
        },
      },
    });

    let result = await appointmentService.aggregateQuery(finalAggregateQuery);

    if (result?.length) {
      return res.status(httpStatus.OK).send({
        message: "Data Found",
        data: result,
        status: true,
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
    // await checkUserAccess(req, moduleType.appointment, actionType.listAll);

    let additionalQuery = [{ $match: matchQuery }];

    let dataExist = await appointmentService.aggregateQuery(additionalQuery);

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
    await checkUserAccess(req, moduleType.appointment, actionType.view);

    let dataExist = await appointmentService.aggregateQuery(additionalQuery);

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

//single view api by mobile number
exports.getByMobile = async (req, res) => {
  try {
    //if no default query then pass {}
    let mobileNumber = req.params.mobile;

    let additionalQuery = [
      {
        $match: {
          mobile: mobileNumber,
          isDeleted: false,
        },
      },
    ];

    let dataExist = await appointmentService.aggregateQuery(additionalQuery);

    if (!dataExist || !dataExist.length) {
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
    await checkUserAccess(req, moduleType.appointment, actionType.list);

    let additionalQuery = [
      {
        $match: {
          organizationId: new mongoose.Types.ObjectId(idToBeSearch),
          isDeleted: false,
        },
      },
    ];

    let dataExist = await appointmentService.aggregateQuery(additionalQuery);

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
    await checkUserAccess(req, moduleType.appointment, actionType.delete);

    if (!(await appointmentService.getOneByMultiField({ _id }))) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }
    const deleteRefCheck = await checkIdInCollectionsThenDelete(
      collectionArrToMatch,
      "appointmentId",
      _id,
    );

    if (deleteRefCheck.status === true) {
      let deleted = await appointmentService.getOneAndDelete({ _id });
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
    await checkUserAccess(req, moduleType.appointment, actionType.statusChange);

    let dataExist = await appointmentService.getOneByMultiField({
      _id,
    });
    if (!dataExist) {
      throw new ApiError(httpStatus.OK, "Data not found.");
    }
    let isActive = dataExist.isActive ? false : true;

    let statusChanged = await appointmentService.getOneAndUpdate(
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

// update arrived
exports.markAsArrived = async (req, res) => {
  try {
    const appointmentId = req.params.id;
    let { status } = req.body;
    const opdNumber = await generateOpdNumber(); //  get value

    //------------------Find data-------------------
    let datafound = await appointmentService.getOneByMultiField({
      _id: new mongoose.Types.ObjectId(appointmentId),
    });

    if (!datafound) {
      throw new ApiError(httpStatus.OK, `Appointment not found.`);
    }

    // ---- Local Server Today Range ----
    const now = new Date();

    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0,
      0,
    );
    const endOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59,
      999,
    );

    const appointmentDate = new Date(datafound.appointmentDateTime);
    if (appointmentDate < startOfToday || appointmentDate > endOfToday) {
      throw new ApiError(
        httpStatus.NOT_ACCEPTABLE,
        "You can only mark arrival on the appointment day.",
      );
    }

    /**
     * check if already marked as arrived then do not allow to mark again
     */
    if (datafound.status === appointmentStatus.arrived) {
      throw new ApiError(
        httpStatus.NOT_ACCEPTABLE,
        `Appointment is already marked as arrived.`,
      );
    }

    /**
     * update appointment status as arrived and save opd number in appointment collection
     */
    const updatedAppointment = await appointmentService.getOneAndUpdate(
      { _id: appointmentId },
      {
        status: appointmentStatus.arrived,
        opdNumber: opdNumber,
      },
    );

    if (updatedAppointment) {
      /**
       * create visit after mark arrived
       */
      let appointmentObj = updatedAppointment.toObject();
      delete appointmentObj._id;

      let dataToBeInsert = {
        ...appointmentObj,
        organizationId: req.userData.organizationId,
        organizationName: req.userData.organizationName,
        appointmentId: appointmentId,
        opdNumber: opdNumber,
        visitType: status,
      };
      let createVisitData = await visitService.createNewData(dataToBeInsert);

      if (!createVisitData) {
        throw new ApiError(httpStatus.NOT_IMPLEMENTED, `Unable to add visit.`);
      }
      return res.status(httpStatus.OK).send({
        message: "OPD Generated Successfully",
        opdNumber: opdNumber, //  returning to frontend
        data: updatedAppointment,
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

// check slot availability
exports.getDaySlotStatus = async (req, res) => {
  try {
    const { clinicId, doctorId, date } = req.body;

    /**
     * Find clinic-doctor mapping
     */
    const clinicDr = await orgClinicDrService.getOneByMultiField({
      clinicId: new mongoose.Types.ObjectId(clinicId),
      doctorId: new mongoose.Types.ObjectId(doctorId),
      isDeleted: false,
      isActive: true,
    });

    if (!clinicDr) {
      throw new ApiError(
        httpStatus.NOT_ACCEPTABLE,
        "Doctor not available in this clinic.",
      );
    }

    /**
     * Check slot availability based on visiting schedule and existing appointments
     */
    const slots = await checkSlotAvailability({
      doctorId,
      clinicId,
      date,
      visitingSchedule: clinicDr.visitingSchedule,
      appointmentService,
    });

    if (slots.length === 0) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        "No slots available for the selected date.",
      );
    }

    return res.status(httpStatus.OK).send({
      message: "Slot status fetched successfully.",
      data: slots,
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
