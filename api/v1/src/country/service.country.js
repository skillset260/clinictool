const Country = require("./schema.country");

/**
 * get by id Country
 * @param {ObjectId} id
 * @returns {Promise<Country>}
 */
const getById = async (id) => {
  return Country.findById(id);
};

/**
 * find one and delete
 * @returns {Promise<Country>}
 */
const findAll = async () => {
  return Country.find();
};

module.exports = {
  getById,
  findAll,
};
