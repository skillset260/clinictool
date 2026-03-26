const mongoose = require("mongoose");
const UserRole = require("../src/userRole/schema.userRole");
const ApiError = require("../../../utilities/apiErrorUtils");
const httpStatus = require("http-status");
const { userEnum } = require("../../utils/enumUtils");

/**
 * Check access with ORG ADMIN BYPASS
 * Throws error if unauthorized
 */
exports.checkUserAccess = async (req, moduleName, actionName) => {
  // SUPER ADMIN → FULL ACCESS
  if (req.userData?.userType === userEnum.superAdmin) {
    return true;
  }

  if (req.userData?.isOrganizationAdmin) {
    return true;
  }

  // roleId missing
  if (!req.userData?.roleId) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You are not authorized to access this resource",
    );
  }

  // fetch role
  const userRoleData = await UserRole.findOne({
    _id: new mongoose.Types.ObjectId(req.userData.roleId),
    isDeleted: false,
    isActive: true,
  });

  if (!userRoleData?.modules?.length) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You are not authorized to access this resource",
    );
  }

  // module check
  const moduleData = userRoleData.modules.find(
    (m) => m.moduleId === moduleName,
  );
  if (!moduleData) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You are not authorized to access this resource",
    );
  }

  // action check
  const allowed = moduleData.moduleAction.some(
    (a) => a.actionId === actionName,
  );

  if (!allowed) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You are not authorized to access this resource",
    );
  }

  return true;
};

/**
 * FILTER RESPONSE FIELDS (OPTIONAL – FUTURE READY)
 */
exports.getAllowedField = (allowedFields, result) => {
  if (!Array.isArray(result)) return result;
  if (!allowedFields?.length) return result;

  return result.map((item) => {
    const filteredItem = {};
    allowedFields.forEach((field) => {
      if (item.hasOwnProperty(field)) {
        filteredItem[field] = item[field];
      }
    });
    return filteredItem;
  });
};
