const VisitFlow = require("./schema.visitFlow");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One VisitFlow by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<VisitFlow>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return VisitFlow.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One VisitFlow by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<VisitFlow>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return VisitFlow.findOne(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * Create VisitFlow
 * @param {object} bodyData
 * @returns {Promise<VisitFlow>}
 */
const createNewData = async (bodyData) => {
  return VisitFlow.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id VisitFlow
 * @param {ObjectId} id
 * @returns {Promise<VisitFlow>}
 */
const getById = async (id) => {
  return VisitFlow.findById(id);
};
//-------------------------------------------

/**
 * Update VisitFlow by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<VisitFlow>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return VisitFlow.findByIdAndUpdate(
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
 * @returns {Promise<VisitFlow>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return VisitFlow.findOneAndUpdate(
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
 * @returns {Promise<VisitFlow>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return VisitFlow.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<VisitFlow>}
 */
const getByIdAndDelete = async (id) => {
  return VisitFlow.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<VisitFlow>}
 */
const getOneAndDelete = async (matchObj) => {
  return VisitFlow.findOneAndUpdate(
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
 * @returns {Promise<VisitFlow>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return VisitFlow.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<VisitFlow>}
 */
const findAll = async () => {
  return VisitFlow.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<VisitFlow>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return VisitFlow.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<VisitFlow>}
 */
const createMany = async (insertDataArray) => {
  return VisitFlow.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<VisitFlow>}
 */
const findCount = async (matchObj) => {
  return VisitFlow.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<VisitFlow>}
 */
const updateMany = async (matchObj, updateObject) => {
  return VisitFlow.updateMany(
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
 * @returns {Promise<VisitFlow>}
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
