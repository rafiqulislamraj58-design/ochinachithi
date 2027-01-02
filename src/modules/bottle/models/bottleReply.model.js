
import mongoose from "mongoose";

const bottleReplySchema = new mongoose.Schema(
  {
    bottleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bottle",
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: ["active", "hidden", "deleted"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

bottleReplySchema.index({ bottleId: 1, createdAt: -1 });

const BottleReply = mongoose.model(
  "BottleReply",
  bottleReplySchema
);

export default BottleReply;
