const logger = require("../../../../config/logger");
const httpStatus = require("http-status");
const ApiError = require("../../../../utilities/apiErrorUtils");
const userRoleService = require("./service.userRole");
const { errorRes } = require("../../../../utilities/resError");
const { searchKeys } = require("./schema.userRole");
const mongoose = require("mongoose");
const {
  checkIdInCollectionsThenDelete,
  collectionArrToMatch,
} = require("../../helper/dependencyDeleteHelper");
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
const { checkUserAccess } = require("../../helper/userAccessHelper");
const { moduleType, actionType } = require("../../../utils/enumUtils");

//-----------------------------------------------------

// Filter pagination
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
    await checkUserAccess(req, moduleType.userRole, actionType.list);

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
    let dataFound = await userRoleService.aggregateQuery(finalAggregateQuery);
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

    let result = await userRoleService.aggregateQuery(finalAggregateQuery);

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
//add start
exports.add = async (req, res) => {
  try {
    const { roleName, modules } = req.body;

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.userRole, actionType.add);

    if (!Array.isArray(modules)) {
      throw new ApiError(httpStatus.BAD_REQUEST, "`module` must be an array");
    }

    // Check if role already exists
    const existsCheck = await userRoleService.isExists([{ roleName }]);
    if (existsCheck.exists) {
      throw new ApiError(httpStatus.CONFLICT, "Role already exists");
    }

    req.body["organizationId"] = req.userData.organizationId;
    req.body["organizationName"] = req.userData.organizationName;

    const created = await userRoleService.createNewData({
      ...req.body,
    });

    return res.status(httpStatus.CREATED).send({
      message: "Role with modules created successfully",
      status: true,
      data: created,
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
    const { id } = req.params;
    const { roleName, modules } = req.body;

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.userRole, actionType.edit);

    // Validate modules
    if (modules && !Array.isArray(modules)) {
      throw new ApiError(httpStatus.BAD_REQUEST, "`module` must be an array");
    }

    // Fetch existing role
    const existing = await userRoleService.getById(id);
    if (!existing) {
      throw new ApiError(httpStatus.NOT_FOUND, "Role not found");
    }

    // Check for duplicate roleName (other than current)
    if (roleName && roleName !== existing.roleName) {
      const duplicate = await userRoleService.isExists([{ roleName }], [id]);
      if (duplicate.exists) {
        throw new ApiError(httpStatus.CONFLICT, "Role name already exists");
      }
    }

    // Clean moduleAction _id if present
    const cleanedModules = modules?.map((mod) => ({
      ...mod,
      moduleAction: mod.moduleAction?.map(({ _id, ...rest }) => rest),
    }));

    const updateData = {
      ...(roleName && { roleName }),
      ...(cleanedModules && { modules: cleanedModules }),
    };

    const updated = await userRoleService.getByIdAndUpdate(id, updateData);

    if (!updated) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, "Update failed");
    }

    return res.status(httpStatus.OK).send({
      message: "Role updated successfully",
      status: true,
      data: updated,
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
//get api
exports.get = async (req, res) => {
  try {
    let matchQuery = {
      isDeleted: false,
      isActive: true,
    };
    // /**
    //  * check user access
    //  */
    // await checkUserAccess(req, moduleType.userRole, actionType.list);

    let additionalQuery = [{ $match: matchQuery }];

    let dataExist = await userRoleService.aggregateQuery(additionalQuery);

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
// get By id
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
    await checkUserAccess(req, moduleType.userRole, actionType.view);

    let dataExist = await userRoleService.aggregateQuery(additionalQuery);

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
    await checkUserAccess(req, moduleType.userRole, actionType.list);

    let additionalQuery = [
      {
        $match: {
          organizationId: new mongoose.Types.ObjectId(idToBeSearch),
          isDeleted: false,
        },
      },
    ];

    let dataExist = await userRoleService.aggregateQuery(additionalQuery);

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
    const _id = req.params.id;

    /**
     * check user access
     */
    await checkUserAccess(req, moduleType.userRole, actionType.delete);

    const exists = await userRoleService.getOneByMultiField({ _id });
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
      const deleted = await userRoleService.getOneAndDelete({ _id });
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
