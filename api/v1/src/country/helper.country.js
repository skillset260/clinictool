const countryService = require("../country/service.country");

const getCountryById = async (countryId) => {
  const country = await countryService.getById(countryId);

  if (!country || country.isDeleted) {
    throw new Error("Invalid country.");
  }

  return {
    id: country._id.toString(),
    name: country.name,
    dial_code: country.dial_code,
    code: country.code,
  };
};

module.exports = {
  getCountryById,
};
