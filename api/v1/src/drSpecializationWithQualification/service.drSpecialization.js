const DrSpecialization = require("./schema.drSpecialization");

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<DrSpecialization>}
 */
const findAll = async () => {
  return DrSpecialization.find();
};

//-------------------------------------------
module.exports = {
  findAll,
};
