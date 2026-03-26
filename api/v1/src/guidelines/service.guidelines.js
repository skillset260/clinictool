const Guideline = require("./schema.guidelines");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One Guideline by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<Guideline>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return Guideline.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One Guideline by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<Guideline>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return Guideline.findOne(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * Create Guideline
 * @param {object} bodyData
 * @returns {Promise<Guideline>}
 */
const createNewData = async (bodyData) => {
  return Guideline.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id Guideline
 * @param {ObjectId} id
 * @returns {Promise<Guideline>}
 */
const getById = async (id) => {
  return Guideline.findById(id);
};
//-------------------------------------------

/**
 * Update Guideline by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<Guideline>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return Guideline.findByIdAndUpdate(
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
 * @returns {Promise<Guideline>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return Guideline.findOneAndUpdate(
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
 * @returns {Promise<Guideline>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return Guideline.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<Guideline>}
 */
const getByIdAndDelete = async (id) => {
  return Guideline.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<Guideline>}
 */
const getOneAndDelete = async (matchObj) => {
  return Guideline.findOneAndUpdate(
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
 * @returns {Promise<Guideline>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return Guideline.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<Guideline>}
 */
const findAll = async () => {
  return Guideline.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<Guideline>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return Guideline.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<Guideline>}
 */
const createMany = async (insertDataArray) => {
  return Guideline.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<Guideline>}
 */
const findCount = async (matchObj) => {
  return Guideline.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<Guideline>}
 */
const updateMany = async (matchObj, updateObject) => {
  return Guideline.updateMany(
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
 * @returns {Promise<Guideline>}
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
