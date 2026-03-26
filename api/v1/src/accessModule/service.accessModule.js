const AccessModule = require("./schema.accessModule");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One AccessModule by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<AccessModule>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return AccessModule.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One AccessModule by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<AccessModule>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return AccessModule.findOne(
    { ...matchObj, isDeleted: false },
    { ...projectObj }
  );
};

//-------------------------------------------

/**
 * Create AccessModule
 * @param {object} bodyData
 * @returns {Promise<AccessModule>}
 */
const createNewData = async (bodyData) => {
  return AccessModule.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id AccessModule
 * @param {ObjectId} id
 * @returns {Promise<AccessModule>}
 */
const getById = async (id) => {
  return AccessModule.findById(id);
};
//-------------------------------------------

/**
 * Update AccessModule by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<AccessModule>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return AccessModule.findByIdAndUpdate(
    { _id: id },
    { ...updateBody },
    { new: true }
  );
};
//-------------------------------------------

/**
 * find One and update
 * @param {object} matchObj
 * @param {Object} updateBody
 * @returns {Promise<AccessModule>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return AccessModule.findOneAndUpdate(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true }
  );
};
//-------------------------------------------
/**
 * find One and update
 * @param {object} matchObj
 * @param {Object} updateBody
 * @returns {Promise<AccessModule>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return AccessModule.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true }
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<AccessModule>}
 */
const getByIdAndDelete = async (id) => {
  return AccessModule.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<AccessModule>}
 */
const getOneAndDelete = async (matchObj) => {
  return AccessModule.findOneAndUpdate(
    { ...matchObj },
    { isDeleted: true },
    { new: true }
  );
};

//-------------------------------------------

/**
 * find one and delete
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<AccessModule>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return AccessModule.find(
    { ...matchObj, isDeleted: false },
    { ...projectObj }
  );
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<AccessModule>}
 */
const findAll = async () => {
  return AccessModule.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<AccessModule>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return AccessModule.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<AccessModule>}
 */
const createMany = async (insertDataArray) => {
  return AccessModule.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<AccessModule>}
 */
const findCount = async (matchObj) => {
  return AccessModule.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<AccessModule>}
 */
const updateMany = async (matchObj, updateObject) => {
  return AccessModule.updateMany(
    { ...matchObj, isDeleted: false },
    { ...updateObject },
    { multi: true, upsert: false }
  );
};
//-------------------------------------------
/**
 *
 * @param {Array} filterArray
 * @param {Array} exceptIds
 * @param {Boolean} combined
 * @returns {Promise<AccessModule>}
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
    })
  );

  return mappedArray.reduce(
    (acc, ele) => {
      if (ele.exists) {
        acc.exists = true;
        acc.existsSummary += `${ele.fieldName.toLowerCase()} already exist. `;
      }
      return acc;
    },
    { exists: false, existsSummary: "" }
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
