const Treatment = require("./schema.treatment");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One Treatment by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<Treatment>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return Treatment.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One Treatment by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<Treatment>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return Treatment.findOne(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * Create Treatment
 * @param {object} bodyData
 * @returns {Promise<Treatment>}
 */
const createNewData = async (bodyData) => {
  return Treatment.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id Treatment
 * @param {ObjectId} id
 * @returns {Promise<Treatment>}
 */
const getById = async (id) => {
  return Treatment.findById(id);
};
//-------------------------------------------

/**
 * Update Treatment by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<Treatment>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return Treatment.findByIdAndUpdate(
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
 * @returns {Promise<Treatment>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return Treatment.findOneAndUpdate(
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
 * @returns {Promise<Treatment>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return Treatment.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<Treatment>}
 */
const getByIdAndDelete = async (id) => {
  return Treatment.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<Treatment>}
 */
const getOneAndDelete = async (matchObj) => {
  return Treatment.findOneAndUpdate(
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
 * @returns {Promise<Treatment>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return Treatment.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<Treatment>}
 */
const findAll = async () => {
  return Treatment.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<Treatment>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return Treatment.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<Treatment>}
 */
const createMany = async (insertDataArray) => {
  return Treatment.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<Treatment>}
 */
const findCount = async (matchObj) => {
  return Treatment.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<Treatment>}
 */
const updateMany = async (matchObj, updateObject) => {
  return Treatment.updateMany(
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
 * @returns {Promise<Treatment>}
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
