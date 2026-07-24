const mongoose = require("mongoose");

const FileSchema = mongoose.Schema(
  {
    name: String,
    data: Buffer,
    contentType: String,
  },

  {
    timestamps: true,
  }
);

const File = mongoose.model("File", FileSchema);
module.exports = File;

