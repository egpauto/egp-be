const JobOrderCart = require("../models/JobOrderCart");
const Service = require("../models/Service");
const { createJobOrderCartIntoDB, getUsersJobOrderCartFromDB, deleteJobOrderCartFromDB, createMultipleJobOrdersIntoDB } = require("../services/jobOrderCart.service");

// exports.createJobOrderCart = async (req, res) => {

//   try {
//     const result = await createJobOrderCartIntoDB(req.body);
//     res.status(201).json({ success: true });
//   } catch (error) {
//     res.status(400).json({ success: false, message: error.message });
//   }
// };

exports.createJobOrderCart = async (req, res) => {
  
  try {
    const { serviceId, ...rest } = req.body;
    // find service details
    const service = await Service.findOne({ serviceId }).select("name price");
    if (!service) {
      return res.status(404).json({ success: false, message: "Service not found" });
    }
    // generate jobId
    const lastCart = await JobOrderCart.find().sort({ _id: -1 }).limit(1);
    const id = lastCart[0]?.jobId;
    const jobId = id ? parseInt(id) + 1 : 1001;

    // prepare data
    const newJobOrderCart = new JobOrderCart({
      ...rest,
      serviceId,
      serviceName: service.name,
      servicePrice: service.price,
      jobId,
      // file: req.file ? req.file.buffer : undefined,
      file: req.file ? {
      data: req?.file.buffer || "",
      fileName: req?.file.originalname || "",  
      mimeType: req?.file.mimetype || "",      
    } : "",
    });


    const result = await newJobOrderCart.save();
    console.log(result)
    res.status(201).json({ success: true, data: newJobOrderCart });
  } catch (error) {
    console.log(error)
    res.status(400).json({ success: false, message: error.message });
  }
};
exports.createMultipleJobOrderCart = async (req, res) => {

  try {
    const result = await createMultipleJobOrdersIntoDB(req.body);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getUserJobCart = async (req, res) => {
  try {
    const { user } = req?.query;
    const result = await getUsersJobOrderCartFromDB(user);
    const totalPrice = result?.reduce((sum, item) => {
      return sum + (Number(item.servicePrice) || 0);
    }, 0);
    res
      .status(201)
      .json({ success: true, data: result, count: result?.length, totalPrice });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getJobCartFile = async (req, res) => {
  
  try {
    const jobOrder = await JobOrderCart.findById(req.params.id);
   
    if (!jobOrder || !jobOrder.file) {
      return res.status(404).json({ success: false, message: "File not found" });
    }
const fileBuffer = jobOrder.file.data;  
    const fileName = jobOrder.file.fileName || "file";  
    const mimeType = jobOrder.file.mimeType || "application/octet-stream";

    res.setHeader("Content-Type", mimeType);
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
    res.send(fileBuffer);
    // res.send(jobOrder.file);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteJobOrderCart = async (req, res) => {
  try {
    const { id } = req?.params;
    const result = await deleteJobOrderCartFromDB(id);
    res.status(200).json({ success: true, message: "successfully Deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};