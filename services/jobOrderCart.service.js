const JobOrderCart = require("../models/JobOrderCart");
const Service = require("../models/Service");

exports.createJobOrderCartIntoDB = async (data) => {

  const findService = await Service.findOne({
    serviceId: data?.serviceId,
  }).select("price name -_id");

  const getJobOrder = await JobOrderCart.find().sort({ _id: -1 }).limit(1);
  const id = getJobOrder[0]?.jobId;

  let jobId;
  if (id) {
    jobId = parseInt(id) + 1;
  } else {
    jobId = 1001;
  }
  const newData = {
    ...data,
    servicePrice: findService?.price,
    serviceName: findService?.name,
    jobId
  };
  if (data?.liquidAssetsTenderAmount !== undefined) {
    newData.liquidAssetsTenderAmount = Number(data.liquidAssetsTenderAmount);
  }

  const result = await JobOrderCart.create(newData);
  return result;
};


exports.createMultipleJobOrdersIntoDB = async (dataArray) => {
  if (!Array.isArray(dataArray) || dataArray.length === 0) {
    throw new Error("Request body must be a non-empty array");
  }

  // Find the latest jobId
  const lastJobOrder = await JobOrderCart.find().sort({ _id: -1 }).limit(1);
  let lastJobId = lastJobOrder[0]?.jobId ? parseInt(lastJobOrder[0].jobId) : 1000;

  const newDataArray = [];

  for (const item of dataArray) {
    // Fetch service info
    const findService = await Service.findOne({
      serviceId: item?.serviceId,
    }).select("price name -_id");

    lastJobId += 1;

    newDataArray.push({
      ...item,
      servicePrice: findService?.price,
      serviceName: findService?.name,
      jobId: lastJobId,
    });
  }


  // Insert all at once
  const result = await JobOrderCart.insertMany(newDataArray);
  return result;
};


exports.getUsersJobOrderCartFromDB = async (userMail) => {
  const result = await JobOrderCart.find({ userMail });
  return result;
};

exports.deleteJobOrderCartFromDB = async (id) => {
  const result = await JobOrderCart.findByIdAndDelete(id);
  return result;
};
