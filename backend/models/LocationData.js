const mongoose = require("mongoose");

const locationDataSchema = new mongoose.Schema(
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
    lat: {
      type: Number,
      required: true,
    },
    lng: {
      type: Number,
      required: true,
    },
    address: {
      type: String,
      default: "Address unavailable",
    },
    accuracy: {
      type: Number,
      default: null,
    },
    isLastKnown: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Index for fast lookup of latest location per user
locationDataSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("LocationData", locationDataSchema);