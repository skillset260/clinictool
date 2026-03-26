const Visit = require("./schema.visit");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One Visit by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<Visit>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return Visit.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One Visit by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<Visit>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return Visit.findOne({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * Create Visit
 * @param {object} bodyData
 * @returns {Promise<Visit>}
 */
const createNewData = async (bodyData) => {
  return Visit.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id Visit
 * @param {ObjectId} id
 * @returns {Promise<Visit>}
 */
const getById = async (id) => {
  return Visit.findById(id);
};
//-------------------------------------------

/**
 * Update Visit by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<Visit>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return Visit.findByIdAndUpdate({ _id: id }, { ...updateBody }, { new: true });
};
//-------------------------------------------

/**
 * find One and update
 * @param {object} matchObj
 * @param {Object} updateBody
 * @returns {Promise<Visit>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return Visit.findOneAndUpdate(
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
 * @returns {Promise<Visit>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return Visit.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<Visit>}
 */
const getByIdAndDelete = async (id) => {
  return Visit.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<Visit>}
 */
const getOneAndDelete = async (matchObj) => {
  return Visit.findOneAndUpdate(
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
 * @returns {Promise<Visit>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return Visit.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<Visit>}
 */
const findAll = async () => {
  return Visit.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<Visit>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return Visit.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<Visit>}
 */
const createMany = async (insertDataArray) => {
  return Visit.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<Visit>}
 */
const findCount = async (matchObj) => {
  return Visit.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<Visit>}
 */
const updateMany = async (matchObj, updateObject) => {
  return Visit.updateMany(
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
 * @returns {Promise<Visit>}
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
