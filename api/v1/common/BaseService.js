class BaseService {
  constructor(model) {
    this.model = model;
  }

  async getOneBySingleField(fieldName, fieldValue) {
    return this.model.findOne({
      [fieldName]: fieldValue,
      isDeleted: false,
    });
  }

  async getOneByMultiField(matchObj, projectObj = {}) {
    return this.model.findOne(
      { ...matchObj, isDeleted: false },
      { ...projectObj }
    );
  }

  async createNewData(bodyData) {
    return this.model.create({ ...bodyData });
  }

  async getById(id) {
    return this.model.findById(id);
  }

  async getByIdAndUpdate(id, updateBody) {
    return this.model.findByIdAndUpdate(
      id,
      { ...updateBody },
      { new: true }
    );
  }

  async getOneAndUpdate(matchObj, updateBody) {
    return this.model.findOneAndUpdate(
      { ...matchObj, isDeleted: false },
      { ...updateBody },
      { new: true }
    );
  }

  async getOneAndDelete(matchObj) {
    return this.model.findOneAndUpdate(
      { ...matchObj },
      { isDeleted: true },
      { new: true }
    );
  }

  async findAllWithQuery(matchObj, projectObj = {}) {
    return this.model.find(
      { ...matchObj, isDeleted: false },
      { ...projectObj }
    );
  }

  async findAll() {
    return this.model.find();
  }

  async aggregateQuery(pipeline) {
    return this.model.aggregate(pipeline);
  }

  async createMany(insertDataArray) {
    return this.model.insertMany(insertDataArray);
  }

  async findCount(matchObj) {
    return this.model.countDocuments({
      ...matchObj,
      isDeleted: false,
    });
  }

  async updateMany(matchObj, updateObject) {
    return this.model.updateMany(
      { ...matchObj, isDeleted: false },
      { ...updateObject }
    );
  }
}

module.exports = BaseService;