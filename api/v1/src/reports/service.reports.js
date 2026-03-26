const Reports = require("./schema.reports");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One Reports by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<Reports>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return Reports.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One Reports by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<Reports>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return Reports.findOne({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * Create Reports
 * @param {object} bodyData
 * @returns {Promise<Reports>}
 */
const createNewData = async (bodyData) => {
  return Reports.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id Reports
 * @param {ObjectId} id
 * @returns {Promise<Reports>}
 */
const getById = async (id) => {
  return Reports.findById(id);
};
//-------------------------------------------

/**
 * Update Reports by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<Reports>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return Reports.findByIdAndUpdate(
    { _id: id },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------

/**
 * find One and update
 * @param {object} matchObj
 * @param {Object} updateBody
 * @returns {Promise<Reports>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return Reports.findOneAndUpdate(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * find One and update
 * @param {object} matchObj
 * @param {Object} updateBody
 * @returns {Promise<Reports>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return Reports.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<Reports>}
 */
const getByIdAndDelete = async (id) => {
  return Reports.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<Reports>}
 */
const getOneAndDelete = async (matchObj) => {
  return Reports.findOneAndUpdate(
    { ...matchObj },
    { isDeleted: true },
    { new: true },
  );
};

//-------------------------------------------

/**
 * find one and delete
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<Reports>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return Reports.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<Reports>}
 */
const findAll = async () => {
  return Reports.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<Reports>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return Reports.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<Reports>}
 */
const createMany = async (insertDataArray) => {
  return Reports.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<Reports>}
 */
const findCount = async (matchObj) => {
  return Reports.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<Reports>}
 */
const updateMany = async (matchObj, updateObject) => {
  return Reports.updateMany(
    { ...matchObj, isDeleted: false },
    { ...updateObject },
    { multi: true, upsert: false },
  );
};
//-------------------------------------------
/**
 *
 * @param {Array} filterArray
 * @param {Array} exceptIds
 * @param {Boolean} combined
 * @returns {Promise<Reports>}
 */
const isExists = async (filterArray, exceptIds = false, combined = false) => {
  if (combined) {
    let combinedObj = await combineObjects(filterArray);

    if (exceptIds) {
      combinedObj["_id"] = { $nin: exceptIds };
    }

    if (await getOneByMultiField({ ...combinedObj })) {
      return {
        exists: true,
        existsSummary: `${Object.keys(combinedObj)} already exist.`,
      };
    }
    return { exists: false, existsSummary: "" };
  }

  let mappedArray = await Promise.all(
    filterArray.map(async (element) => {
      if (exceptIds) {
        element["_id"] = { $nin: exceptIds };
      }
      if (await getOneByMultiField({ ...element })) {
        return { exists: true, fieldName: Object.keys(element)[0] };
      }
      return { exists: false, fieldName: Object.keys(element)[0] };
    }),
  );

  return mappedArray.reduce(
    (acc, ele) => {
      if (ele.exists) {
        acc.exists = true;
        acc.existsSummary += `${ele.fieldName.toLowerCase()} already exist. `;
      }
      return acc;
    },
    { exists: false, existsSummary: "" },
  );
};

//-------------------------------------------
module.exports = {
  getOneBySingleField,
  getOneByMultiField,
  createNewData,
  getById,
  getByIdAndUpdate,
  getOneAndUpdate,
  getByIdAndDelete,
  getOneAndDelete,
  aggregateQuery,
  findAllWithQuery,
  findAll,
  onlyUpdateOne,
  createMany,
  findCount,
  isExists,
  updateMany,
};
