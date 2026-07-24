const Service = require("../models/Service");

exports.createServiceIntoDB = async (data) => {
  const getLastService = await Service.find().sort({ _id: -1 }).limit(1);
  const id = getLastService[0]?.serviceId;

  let serviceId;
  if (id) {
    serviceId = parseInt(id) + 1;
  } else {
    serviceId = 1001;
  }

  const result = await Service.create({ ...data, serviceId });
  return result;
};

exports.getAllServicesFromDB = async (searchTerm) => {
  let query = {};
  if (searchTerm && searchTerm !== "undefined") {
    query = {
      $or: [
        { name: { $regex: searchTerm, $options: "i" } },
        { price: { $regex: searchTerm, $options: "i" } },
      ],
    };
  }
  const result = await Service.find(query);
  return result;
};

exports.updateSingleServiceInDB = async (id, data) => {
  const result = await Service.findByIdAndUpdate(id, data, {
    new: true,
  });
  return result;
};

exports.getSingleServiceFromDB = async (id) => {
  const result = await Service.findById(id);
  return result;
};

exports.deleteServiceFromDB = async (id) => {
  const result = await Service.findByIdAndDelete(id);
  return result;
};
