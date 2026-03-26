const mongoose = require("mongoose");

const buildMatchQuery = ({
  orgId,
  dynamicKey = "_id",
  dynamicValue = null,
  extraFilters = {},
}) => {
  let matchQuery = {
    organizationId: new mongoose.Types.ObjectId(orgId),
    isDeleted: false,
    isActive: true,
    ...extraFilters,
  };

  if (dynamicValue) {
    matchQuery[dynamicKey] = new mongoose.Types.ObjectId(dynamicValue);
  }

  return matchQuery;
};

module.exports = {
  buildMatchQuery,
};