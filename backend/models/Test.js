
import mongoose from "mongoose";

const testSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    mode: {
      type: String,
      required: true,
      trim: true,
    },

    wpm: {
      type: Number,
      required: true,
      min: 0,
    },

    accuracy: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    cpm: {
      type: Number,
      default: 0,
      min: 0,
    },

    duration: {
      type: Number,
      default: 60,
    },

    status: {
      type: String,
      enum: ["Completed", "Pending"],
      default: "Completed",
    },
  },
  { timestamps: true }
);

const Test = mongoose.model("Test", testSchema);

export default Test;
