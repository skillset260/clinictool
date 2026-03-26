const followup = require("./schema.followup");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One followup by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<followup>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return followup.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One followup by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<followup>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return followup.findOne({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * Create followup
 * @param {object} bodyData
 * @returns {Promise<followup>}
 */
const createNewData = async (bodyData) => {
  return followup.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id followup
 * @param {ObjectId} id
 * @returns {Promise<followup>}
 */
const getById = async (id) => {
  return followup.findById(id);
};
//-------------------------------------------

/**
 * Update followup by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<followup>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return followup.findByIdAndUpdate(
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
 * @returns {Promise<followup>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return followup.findOneAndUpdate(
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
 * @returns {Promise<followup>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return followup.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<followup>}
 */
const getByIdAndDelete = async (id) => {
  return followup.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<followup>}
 */
const getOneAndDelete = async (matchObj) => {
  return followup.findOneAndUpdate(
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
 * @returns {Promise<followup>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return followup.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<followup>}
 */
const findAll = async () => {
  return followup.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<followup>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return followup.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<followup>}
 */
const createMany = async (insertDataArray) => {
  return followup.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<followup>}
 */
const findCount = async (matchObj) => {
  return followup.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<followup>}
 */
const updateMany = async (matchObj, updateObject) => {
  return followup.updateMany(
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
 * @returns {Promise<followup>}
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
        acc.existsSummary += `${ele.fieldName} already exist. `;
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
