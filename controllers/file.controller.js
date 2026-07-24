const { saveFileInDb } = require("../services/file.service");

exports.uploadFile = async (req, res) => {
 
    try {
      if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  
      const savedFile = await saveFileInDb(req.file);
      res.status(201).json({ message: "File uploaded", file: savedFile });
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  };