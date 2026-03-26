const Medication = require("./schema.medication");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One Medication by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<Medication>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return Medication.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One Medication by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<Medication>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return Medication.findOne(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * Create Medication
 * @param {object} bodyData
 * @returns {Promise<Medication>}
 */
const createNewData = async (bodyData) => {
  return Medication.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id Medication
 * @param {ObjectId} id
 * @returns {Promise<Medication>}
 */
const getById = async (id) => {
  return Medication.findById(id);
};
//-------------------------------------------

/**
 * Update Medication by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<Medication>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return Medication.findByIdAndUpdate(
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
 * @returns {Promise<Medication>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return Medication.findOneAndUpdate(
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
 * @returns {Promise<Medication>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return Medication.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<Medication>}
 */
const getByIdAndDelete = async (id) => {
  return Medication.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<Medication>}
 */
const getOneAndDelete = async (matchObj) => {
  return Medication.findOneAndUpdate(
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
 * @returns {Promise<Medication>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return Medication.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<Medication>}
 */
const findAll = async () => {
  return Medication.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<Medication>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return Medication.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<Medication>}
 */
const createMany = async (insertDataArray) => {
  return Medication.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<Medication>}
 */
const findCount = async (matchObj) => {
  return Medication.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<Medication>}
 */
const updateMany = async (matchObj, updateObject) => {
  return Medication.updateMany(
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
 * @returns {Promise<Medication>}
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
