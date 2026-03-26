const Clinic = require("./schema.clinic");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One Clinic by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<Clinic>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return Clinic.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One Clinic by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<Clinic>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return Clinic.findOne({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * Create Clinic
 * @param {object} bodyData
 * @returns {Promise<Clinic>}
 */
const createNewData = async (bodyData) => {
  return Clinic.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id Clinic
 * @param {ObjectId} id
 * @returns {Promise<Clinic>}
 */
const getById = async (id) => {
  return Clinic.findById(id);
};
//-------------------------------------------

/**
 * Update Clinic by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<Clinic>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return Clinic.findByIdAndUpdate(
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
 * @returns {Promise<Clinic>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return Clinic.findOneAndUpdate(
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
 * @returns {Promise<Clinic>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return Clinic.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<Clinic>}
 */
const getByIdAndDelete = async (id) => {
  return Clinic.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<Clinic>}
 */
const getOneAndDelete = async (matchObj) => {
  return Clinic.findOneAndUpdate(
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
 * @returns {Promise<Clinic>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return Clinic.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<Clinic>}
 */
const findAll = async () => {
  return Clinic.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<Clinic>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return Clinic.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<Clinic>}
 */
const createMany = async (insertDataArray) => {
  return Clinic.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<Clinic>}
 */
const findCount = async (matchObj) => {
  return Clinic.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<Clinic>}
 */
const updateMany = async (matchObj, updateObject) => {
  return Clinic.updateMany(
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
 * @returns {Promise<Clinic>}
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
