const complaint = require("./schema.complaint");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One complaint by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<complaint>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return complaint.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One complaint by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<complaint>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return complaint.findOne(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * Create complaint
 * @param {object} bodyData
 * @returns {Promise<complaint>}
 */
const createNewData = async (bodyData) => {
  return complaint.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id complaint
 * @param {ObjectId} id
 * @returns {Promise<complaint>}
 */
const getById = async (id) => {
  return complaint.findById(id);
};
//-------------------------------------------

/**
 * Update complaint by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<complaint>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return complaint.findByIdAndUpdate(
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
 * @returns {Promise<complaint>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return complaint.findOneAndUpdate(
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
 * @returns {Promise<complaint>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return complaint.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<complaint>}
 */
const getByIdAndDelete = async (id) => {
  return complaint.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<complaint>}
 */
const getOneAndDelete = async (matchObj) => {
  return complaint.findOneAndUpdate(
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
 * @returns {Promise<complaint>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return complaint.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<complaint>}
 */
const findAll = async () => {
  return complaint.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<complaint>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return complaint.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<complaint>}
 */
const createMany = async (insertDataArray) => {
  return complaint.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<complaint>}
 */
const findCount = async (matchObj) => {
  return complaint.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<complaint>}
 */
const updateMany = async (matchObj, updateObject) => {
  return complaint.updateMany(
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
 * @returns {Promise<complaint>}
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
