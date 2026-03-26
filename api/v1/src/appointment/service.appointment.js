const Appointment = require("./schema.appointment");
const { combineObjects } = require("../../helper/utils");

const moment = require("moment");

const generateOpdNumber = async () => {
  const todayStart = moment().startOf("day").toDate();
  const todayEnd = moment().endOf("day").toDate();

  const todayCount = await Appointment.countDocuments({
    appointmentDate: {
      $gte: todayStart,
      $lte: todayEnd,
    },
    isDeleted: false,
  });

  const nextNumber = todayCount + 1;

  const formattedDate = moment().format("YYYYMMDD");

  const paddedNumber = String(nextNumber).padStart(4, "0");

  return `OPD-${formattedDate}-${paddedNumber}`;
};

//-------------------------------------------
/**
 * Get One Appointment by single field
 * @param {string} fieldName
 * @param {string} fieldValue
 * @returns {Promise<Appointment>}
 */
const getOneBySingleField = async (fieldName, fieldValue) => {
  return Appointment.findOne({ [fieldName]: fieldValue, isDeleted: false });
};

//-------------------------------------------

/**
 * Get One Appointment by multiple Fields field
 * @param {object} matchObj
 * @param {object} projectObj
 * @returns {Promise<Appointment>}
 */
const getOneByMultiField = async (matchObj, projectObj) => {
  return Appointment.findOne(
    { ...matchObj, isDeleted: false },
    { ...projectObj },
  );
};

//-------------------------------------------

/**
 * Create Appointment
 * @param {object} bodyData
 * @returns {Promise<Appointment>}
 */
const createNewData = async (bodyData) => {
  return Appointment.create({ ...bodyData });
};
//-------------------------------------------

/**
 * get by id Appointment
 * @param {ObjectId} id
 * @returns {Promise<Appointment>}
 */
const getById = async (id) => {
  return Appointment.findById(id);
};
//-------------------------------------------

/**
 * Update Appointment by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<Appointment>}
 */
const getByIdAndUpdate = async (id, updateBody) => {
  return Appointment.findByIdAndUpdate(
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
 * @returns {Promise<Appointment>}
 */
const getOneAndUpdate = async (matchObj, updateBody) => {
  return Appointment.findOneAndUpdate(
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
 * @returns {Promise<Appointment>}
 */
const onlyUpdateOne = async (matchObj, updateBody) => {
  return Appointment.updateOne(
    { ...matchObj, isDeleted: false },
    { ...updateBody },
    { new: true },
  );
};
//-------------------------------------------
/**
 * Delete by id
 * @param {ObjectId} id
 * @returns {Promise<Appointment>}
 */
const getByIdAndDelete = async (id) => {
  return Appointment.findByIdAndDelete(id);
};

//-------------------------------------------
/**
 * find one and delete
 * @param {object} matchObj
 * @returns {Promise<Appointment>}
 */
const getOneAndDelete = async (matchObj) => {
  return Appointment.findOneAndUpdate(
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
 * @returns {Promise<Appointment>}
 */
const findAllWithQuery = async (matchObj, projectObj) => {
  return Appointment.find({ ...matchObj, isDeleted: false }, { ...projectObj });
};

//-------------------------------------------

/**
 * find one and delete
 * @returns {Promise<Appointment>}
 */
const findAll = async () => {
  return Appointment.find();
};

//-------------------------------------------
/**
 * find one and delete
 * @param {Array} aggregateQueryArray
 * @returns {Promise<Appointment>}
 */
const aggregateQuery = async (aggregateQueryArray) => {
  return Appointment.aggregate(aggregateQueryArray);
};
//-------------------------------------------
/**
 * find one and delete
 * @param {Array} insertDataArray
 * @returns {Promise<Appointment>}
 */
const createMany = async (insertDataArray) => {
  return Appointment.insertMany(insertDataArray);
};
//-------------------------------------------

/**
 * find Count and delete
 * @param {object} matchObj
 * @returns {Promise<Appointment>}
 */
const findCount = async (matchObj) => {
  return Appointment.find({ ...matchObj, isDeleted: false }).count();
};
//-------------------------------------------
/**
 * find Count and delete
 * @param {object} matchObj
 * @param {object} updateObject
 * @returns {Promise<Appointment>}
 */
const updateMany = async (matchObj, updateObject) => {
  return Appointment.updateMany(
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
 * @returns {Promise<Appointment>}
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
