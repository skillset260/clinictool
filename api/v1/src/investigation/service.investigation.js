const Investigation = require("./schema.investigation");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One Investigation by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<Investigation>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return Investigation.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One Investigation by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<Investigation>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return Investigation.findOne(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * Create Investigation
 * @param {object} bodyData
 * @returns {Promise<Investigation>}
 */
const createNewData = async (bodyData) => {
  return Investigation.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id Investigation
 * @param {ObjectId} id
 * @returns {Promise<Investigation>}
 */
const getById = async (id) => {
  return Investigation.findById(id);
};
//-------------------------------------------

/**
 * Update Investigation by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<Investigation>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return Investigation.findByIdAndUpdate(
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
 * @returns {Promise<Investigation>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return Investigation.findOneAndUpdate(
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
 * @returns {Promise<Investigation>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return Investigation.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<Investigation>}
 */
const getByIdAndDelete = async (id) => {
  return Investigation.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<Investigation>}
 */
const getOneAndDelete = async (matchObj) => {
  return Investigation.findOneAndUpdate(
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
 * @returns {Promise<Investigation>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return Investigation.find(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<Investigation>}
 */
const findAll = async () => {
  return Investigation.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<Investigation>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return Investigation.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<Investigation>}
 */
const createMany = async (insertDataArray) => {
  return Investigation.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<Investigation>}
 */
const findCount = async (matchObj) => {
  return Investigation.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<Investigation>}
 */
const updateMany = async (matchObj, updateObject) => {
  return Investigation.updateMany(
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
 * @returns {Promise<Investigation>}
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
