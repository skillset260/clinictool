const Doctor = require("./schema.doctor");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One Doctor by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<Doctor>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return Doctor.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One Doctor by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<Doctor>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return Doctor.findOne({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * Create Doctor
 * @param {object} bodyData
 * @returns {Promise<Doctor>}
 */
const createNewData = async (bodyData) => {
  return Doctor.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id Doctor
 * @param {ObjectId} id
 * @returns {Promise<Doctor>}
 */
const getById = async (id) => {
  return Doctor.findById(id);
};
//-------------------------------------------

/**
 * Update Doctor by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<Doctor>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return Doctor.findByIdAndUpdate(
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
 * @returns {Promise<Doctor>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return Doctor.findOneAndUpdate(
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
 * @returns {Promise<Doctor>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return Doctor.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<Doctor>}
 */
const getByIdAndDelete = async (id) => {
  return Doctor.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<Doctor>}
 */
const getOneAndDelete = async (matchObj) => {
  return Doctor.findOneAndUpdate(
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
 * @returns {Promise<Doctor>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return Doctor.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<Doctor>}
 */
const findAll = async () => {
  return Doctor.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<Doctor>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return Doctor.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<Doctor>}
 */
const createMany = async (insertDataArray) => {
  return Doctor.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<Doctor>}
 */
const findCount = async (matchObj) => {
  return Doctor.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<Doctor>}
 */
const updateMany = async (matchObj, updateObject) => {
  return Doctor.updateMany(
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
 * @returns {Promise<Doctor>}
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
