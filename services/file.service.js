const File = require("../models/File");


exports.saveFileInDb = async (file) => {
  console.log("file", file);
  try{
    const newFile = new File({
      name: file.originalname,
      data: file.buffer,
      contentType: file.mimetype,
    });
  
    return await newFile.save();
  }catch(error){
    console.log(error)
  }
};
