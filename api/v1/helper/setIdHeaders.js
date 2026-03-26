const setIdHeaders = (res, data, rootName = "clinic") => {
  if (!data || typeof data !== "object") return;
  // Root ID
  if (data._id) {
    const rootId = data._id.toString();
    res.set(`x-${rootName}-id`, rootId);
  }

  // First-level nested objects only
  Object.keys(data).forEach((key) => {
    const value = data[key];

    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      value._id
    ) {
      const nestedId = value._id.toString();
      res.set(`x-${key}-id`, nestedId);
    }
  });
};
module.exports = setIdHeaders;
