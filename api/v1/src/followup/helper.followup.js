const ApiError = require("../../../../utilities/apiErrorUtils");
const httpStatus = require("http-status");
const followupService = require("./service.followup");
const moment = require("moment");

/*
 * add visit followup entry
 */
const addfollowup = async (followupDetails) => {
  try {
    if (followupDetails.nextFollowupRequired) {
      const createfollowup = await followupService.createNewData({
        ...followupDetails,
      });

      if (!createfollowup) {
        throw new ApiError(httpStatus.NOT_IMPLEMENTED, `Something went wrong.`);
      }
      return createfollowup;
    }
    return true;
  } catch (err) {
    console.log(err);
    throw err;
  }
};

module.exports = {
  addfollowup,
};
