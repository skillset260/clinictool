const crypto = require("crypto");
const redisClient = require("../../../database/redis");

//creating hash for object
const hashJson = (moduleName, method, route, json) => {
  const sortedJson = sortArrays(removeSpaces(json));
  const jsonString = JSON.stringify(sortedJson).toLowerCase();
  const hash = crypto
    .createHash("sha256")
    .update(`${method}-${route}-${jsonString}`)
    .digest("hex");
  return `${moduleName}:${hash}`;
};

//removing spaces
const removeSpaces = (obj) => {
  if (typeof obj === "object" && obj !== null) {
    if (Array.isArray(obj)) {
      return obj.map(removeSpaces);
    } else {
      const newObj = {};
      Object.keys(obj)
        .sort()
        .forEach((key) => {
          newObj[key] = removeSpaces(obj[key]);
        });
      return newObj;
    }
  } else if (typeof obj === "string") {
    return obj.replace(/\s/g, ""); // Remove spaces from string
  } else {
    return obj;
  }
};

// sort array data
const sortArrays = (obj) => {
  if (typeof obj === "object" && obj !== null) {
    if (Array.isArray(obj)) {
      return obj.map(sortArrays).sort((a, b) => {
        if (typeof a === "object" && a !== null) {
          a = sortArrays(a);
        }
        if (typeof b === "object" && b !== null) {
          b = sortArrays(b);
        }
        return JSON.stringify(a).localeCompare(JSON.stringify(b));
      });
    } else {
      const sortedObject = {};
      Object.keys(obj)
        .sort()
        .forEach((key) => {
          sortedObject[key] = sortArrays(obj[key]);
        });
      return sortedObject;
    }
  } else {
    return obj;
  }
};

//seach hash in redis db
const findHashInRedis = async (hashedValue) => {
  try {
    let responseResult = await redisClient.get(hashedValue);
    if (responseResult) {
      return JSON.parse(responseResult);
    }
    return null;
  } catch (err) {
    console.error(err);
    return null;
  }
};

// get data from cache
const getDataInCache = async (moduleName, req) => {
  try {
    let hashedValue = hashJson(
      moduleName,
      req.method,
      req.originalUrl,
      req.body,
    );
    let dataExist = await findHashInRedis(hashedValue);
    return dataExist;
  } catch (err) {
    console.log(err);
    return null;
  }
};

// set hash to redis db
const setHashToRedis = async (moduleName, req, restoSend) => {
  try {
    let hashedValue = hashJson(
      moduleName,
      req.method,
      req.originalUrl,
      req.body,
    );
    let value = JSON.stringify({ ...restoSend });

    await redisClient.set(hashedValue, value);

    return {
      message: "Data cached",
      status: true,
      data: null,
    };
  } catch (err) {
    console.log(err);
    return {
      message: "Data couldn't cached",
      status: false,
      data: null,
    };
  }
};

// delete all cache data
const emptyRedisDatabase = async (moduleName) => {
  try {
    const keys = await redisClient.keys(`${moduleName}:*`);

    if (keys.length > 0) {
      await redisClient.del(keys);
    }

    return {
      message: `Cleared cache for module: ${moduleName}`,
      status: true,
      data: keys.length,
    };
  } catch (err) {
    return {
      message: `Error occurred: ${err.message}`,
      status: false,
      data: null,
    };
  }
};

module.exports = {
  getDataInCache,
  setHashToRedis,
  emptyRedisDatabase,
};
