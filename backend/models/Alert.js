const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sensorDataId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SensorData",
      default: null,
    },
    type: {
      type: String,
      enum: [
        "free_fall",
        "possible_fall",
        "phone_off",
        "location_permission_revoked",
        "stationary_too_long",
        "voice_trigger", // NEW: keyword se triggered alert
      ],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "cancelled", "sent"],
      default: "pending",
    },
    location: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    lastKnownAddress: {
      type: String,
      default: null,
    },
    // Keyword jo match hua (voice_trigger alerts ke liye)
    triggeredKeyword: {
      type: String,
      default: null,
    },
    cancelledAt: { type: Date, default: null },
    sentAt: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Alert", alertSchema);