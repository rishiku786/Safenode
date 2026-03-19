
const mongoose = require("mongoose");

const sensorDataSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    z: { type: Number, required: true },
    acc: {
      
      type: Number,
      required: true,
    },
    detectionStatus: {
      
      type: String,
      enum: ["normal", "possible_fall", "free_fall"],
      default: "normal",
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SensorData", sensorDataSchema);