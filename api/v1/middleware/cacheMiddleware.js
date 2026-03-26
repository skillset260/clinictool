const { errorRes } = require("../../../utilities/apiErrorUtils");
const cacheHelper = require("../helper/cacheHelper");

const findInCache = (moduleName) => {
  return async (req, res, next) => {
    try {
      let getHash = await cacheHelper.getDataInCache(moduleName, req);

      if (getHash) {
        return res.status(200).send(getHash);
      }

      next();
    } catch (err) {
      console.error(err);
      let errData = errorRes(err);
      next();
    }
  };
};

module.exports = {
  findInCache,
};
