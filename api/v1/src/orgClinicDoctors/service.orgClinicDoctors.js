const OrgClinicDoctors = require("./schema.orgClinicDoctors");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One OrgClinicDoctors by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<OrgClinicDoctors>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return OrgClinicDoctors.findOne({
    [fieldName]: fieldValue,
    isDeleted: false,
  });
};

//-------------------------------------------

/**
 * Get One OrgClinicDoctors by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<OrgClinicDoctors>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return OrgClinicDoctors.findOne(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * Create OrgClinicDoctors
 * @param {object} bodyData
 * @returns {Promise<OrgClinicDoctors>}
 */
const createNewData = async (bodyData) => {
  return OrgClinicDoctors.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id OrgClinicDoctors
 * @param {ObjectId} id
 * @returns {Promise<OrgClinicDoctors>}
 */
const getById = async (id) => {
  return OrgClinicDoctors.findById(id);
};
//-------------------------------------------

/**
 * Update OrgClinicDoctors by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<OrgClinicDoctors>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return OrgClinicDoctors.findByIdAndUpdate(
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
 * @returns {Promise<OrgClinicDoctors>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return OrgClinicDoctors.findOneAndUpdate(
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
 * @returns {Promise<OrgClinicDoctors>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return OrgClinicDoctors.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<OrgClinicDoctors>}
 */
const getByIdAndDelete = async (id) => {
  return OrgClinicDoctors.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<OrgClinicDoctors>}
 */
const getOneAndDelete = async (matchObj) => {
  return OrgClinicDoctors.findOneAndUpdate(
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
 * @returns {Promise<OrgClinicDoctors>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return OrgClinicDoctors.find(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<OrgClinicDoctors>}
 */
const findAll = async () => {
  return OrgClinicDoctors.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<OrgClinicDoctors>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return OrgClinicDoctors.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<OrgClinicDoctors>}
 */
const createMany = async (insertDataArray) => {
  return OrgClinicDoctors.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<OrgClinicDoctors>}
 */
const findCount = async (matchObj) => {
  return OrgClinicDoctors.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<OrgClinicDoctors>}
 */
const updateMany = async (matchObj, updateObject) => {
  return OrgClinicDoctors.updateMany(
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
 * @returns {Promise<OrgClinicDoctors>}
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
