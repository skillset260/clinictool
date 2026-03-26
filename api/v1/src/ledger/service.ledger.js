const Ledger = require("./schema.ledger");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One Ledger by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<Ledger>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return Ledger.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One Ledger by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<Ledger>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return Ledger.findOne({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * Create Ledger
 * @param {object} bodyData
 * @returns {Promise<Ledger>}
 */
const createNewData = async (bodyData) => {
  return Ledger.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id Ledger
 * @param {ObjectId} id
 * @returns {Promise<Ledger>}
 */
const getById = async (id) => {
  return Ledger.findById(id);
};
//-------------------------------------------

/**
 * Update Ledger by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<Ledger>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return Ledger.findByIdAndUpdate(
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
 * @returns {Promise<Ledger>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return Ledger.findOneAndUpdate(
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
 * @returns {Promise<Ledger>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return Ledger.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<Ledger>}
 */
const getByIdAndDelete = async (id) => {
  return Ledger.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<Ledger>}
 */
const getOneAndDelete = async (matchObj) => {
  return Ledger.findOneAndUpdate(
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
 * @returns {Promise<Ledger>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return Ledger.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<Ledger>}
 */
const findAll = async () => {
  return Ledger.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<Ledger>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return Ledger.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<Ledger>}
 */
const createMany = async (insertDataArray) => {
  return Ledger.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<Ledger>}
 */
const findCount = async (matchObj) => {
  return Ledger.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<Ledger>}
 */
const updateMany = async (matchObj, updateObject) => {
  return Ledger.updateMany(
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
 * @returns {Promise<Ledger>}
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
