const OrgClinicDrTreatments = require("./schema.orgClinicDrTreatments");
const { combineObjects } = require("../../helper/utils");

//-------------------------------------------
/**
 * Get One OrgClinicDrTreatments by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return OrgClinicDrTreatments.findOne({
    [fieldName]: fieldValue,
    isDeleted: false,
  });
};

//-------------------------------------------

/**
 * Get One OrgClinicDrTreatments by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return OrgClinicDrTreatments.findOne(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * Create OrgClinicDrTreatments
 * @param {object} bodyData
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const createNewData = async (bodyData) => {
  return OrgClinicDrTreatments.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id OrgClinicDrTreatments
 * @param {ObjectId} id
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const getById = async (id) => {
  return OrgClinicDrTreatments.findById(id);
};
//-------------------------------------------

/**
 * Update OrgClinicDrTreatments by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return OrgClinicDrTreatments.findByIdAndUpdate(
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
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return OrgClinicDrTreatments.findOneAndUpdate(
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
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return OrgClinicDrTreatments.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const getByIdAndDelete = async (id) => {
  return OrgClinicDrTreatments.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const getOneAndDelete = async (matchObj) => {
  return OrgClinicDrTreatments.findOneAndUpdate(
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
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return OrgClinicDrTreatments.find(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const findAll = async () => {
  return OrgClinicDrTreatments.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return OrgClinicDrTreatments.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const createMany = async (insertDataArray) => {
  return OrgClinicDrTreatments.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const findCount = async (matchObj) => {
  return OrgClinicDrTreatments.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<OrgClinicDrTreatments>}
 */
const updateMany = async (matchObj, updateObject) => {
  return OrgClinicDrTreatments.updateMany(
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
 * @returns {Promise<OrgClinicDrTreatments>}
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
