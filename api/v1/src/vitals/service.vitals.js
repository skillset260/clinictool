const vitals = require("./schema.vitals");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One vitals by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<vitals>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return vitals.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One vitals by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<vitals>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return vitals.findOne({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * Create vitals
 * @param {object} bodyData
 * @returns {Promise<vitals>}
 */
const createNewData = async (bodyData) => {
  return vitals.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id vitals
 * @param {ObjectId} id
 * @returns {Promise<vitals>}
 */
const getById = async (id) => {
  return vitals.findById(id);
};
//-------------------------------------------

/**
 * Update vitals by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<vitals>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return vitals.findByIdAndUpdate(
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
 * @returns {Promise<vitals>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return vitals.findOneAndUpdate(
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
 * @returns {Promise<vitals>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return vitals.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<vitals>}
 */
const getByIdAndDelete = async (id) => {
  return vitals.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<vitals>}
 */
const getOneAndDelete = async (matchObj) => {
  return vitals.findOneAndUpdate(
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
 * @returns {Promise<vitals>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return vitals.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<vitals>}
 */
const findAll = async () => {
  return vitals.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<vitals>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return vitals.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<vitals>}
 */
const createMany = async (insertDataArray) => {
  return vitals.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<vitals>}
 */
const findCount = async (matchObj) => {
  return vitals.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<vitals>}
 */
const updateMany = async (matchObj, updateObject) => {
  return vitals.updateMany(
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
 * @returns {Promise<vitals>}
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
