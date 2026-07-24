const mongoose = require("mongoose");

const ServiceSchema = mongoose.Schema(
  {
    serviceId: {
      type: Number,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
  },

  {
    timestamps: true,
  }
);

const Service = mongoose.model("Service", ServiceSchema);
module.exports = Service;

