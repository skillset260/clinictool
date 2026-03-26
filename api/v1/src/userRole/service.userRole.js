const UserRole = require("./schema.userRole");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One UserRole by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<UserRole>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return UserRole.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One UserRole by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<UserRole>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return UserRole.findOne(
    { ...matchObj, isDeleted: false },
    { ...projectObj }
  );
};

//-------------------------------------------

/**
 * Create UserRole
 * @param {object} bodyData
 * @returns {Promise<UserRole>}
 */
const createNewData = async (bodyData) => {
  return UserRole.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id UserRole
 * @param {ObjectId} id
 * @returns {Promise<UserRole>}
 */
const getById = async (id) => {
  return UserRole.findById(id);
};
//-------------------------------------------

/**
 * Update UserRole by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<UserRole>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return UserRole.findByIdAndUpdate(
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
 * @returns {Promise<UserRole>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return UserRole.findOneAndUpdate(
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
 * @returns {Promise<UserRole>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return UserRole.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true }
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<UserRole>}
 */
const getByIdAndDelete = async (id) => {
  return UserRole.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<UserRole>}
 */
const getOneAndDelete = async (matchObj) => {
  return UserRole.findOneAndUpdate(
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
 * @returns {Promise<UserRole>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return UserRole.find(
    { ...matchObj, isDeleted: false },
    { ...projectObj }
  );
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<UserRole>}
 */
const findAll = async () => {
  return UserRole.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<UserRole>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return UserRole.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<UserRole>}
 */
const createMany = async (insertDataArray) => {
  return UserRole.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<UserRole>}
 */
const findCount = async (matchObj) => {
  return UserRole.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<UserRole>}
 */
const updateMany = async (matchObj, updateObject) => {
  return UserRole.updateMany(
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
 * @returns {Promise<UserRole>}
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
