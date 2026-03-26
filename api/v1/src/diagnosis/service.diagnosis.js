const Diagnosis = require("./schema.diagnosis");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One Diagnosis by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<Diagnosis>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return Diagnosis.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One Diagnosis by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<Diagnosis>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return Diagnosis.findOne(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * Create Diagnosis
 * @param {object} bodyData
 * @returns {Promise<Diagnosis>}
 */
const createNewData = async (bodyData) => {
  return Diagnosis.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id Diagnosis
 * @param {ObjectId} id
 * @returns {Promise<Diagnosis>}
 */
const getById = async (id) => {
  return Diagnosis.findById(id);
};
//-------------------------------------------

/**
 * Update Diagnosis by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<Diagnosis>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return Diagnosis.findByIdAndUpdate(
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
 * @returns {Promise<Diagnosis>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return Diagnosis.findOneAndUpdate(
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
 * @returns {Promise<Diagnosis>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return Diagnosis.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<Diagnosis>}
 */
const getByIdAndDelete = async (id) => {
  return Diagnosis.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<Diagnosis>}
 */
const getOneAndDelete = async (matchObj) => {
  return Diagnosis.findOneAndUpdate(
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
 * @returns {Promise<Diagnosis>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return Diagnosis.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<Diagnosis>}
 */
const findAll = async () => {
  return Diagnosis.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<Diagnosis>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return Diagnosis.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<Diagnosis>}
 */
const createMany = async (insertDataArray) => {
  return Diagnosis.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<Diagnosis>}
 */
const findCount = async (matchObj) => {
  return Diagnosis.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<Diagnosis>}
 */
const updateMany = async (matchObj, updateObject) => {
  return Diagnosis.updateMany(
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
 * @returns {Promise<Diagnosis>}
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
