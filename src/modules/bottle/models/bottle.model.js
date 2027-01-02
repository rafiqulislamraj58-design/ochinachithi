
import mongoose from "mongoose";

const bottleSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "love",
        "pain",
        "loneliness",
        "friendship",
        "regret",
        "hope",
        "life-story",
        "other",
      ],
    },

    mood: {
      type: String,
      trim: true,
      maxlength: 50,
      default: null,
    },

    secretKeyHash: {
      type: String,
      required: true,
      select: false,
    },

    status: {
      type: String,
      enum: ["active", "replied", "hidden", "expired", "deleted"],
      default: "active",
    },

    replyCount: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

   expiresAt: {
  type: Date,
  required: true,
  validate: {
    validator: (value) =>
      value instanceof Date && !Number.isNaN(value.getTime()),
    message: "Expiration date must be a valid date",
  },
},
  },
  {
  timestamps: true,
  strict: true,
  versionKey: "__v",
},
);
bottleSchema.index({ status: 1, createdAt: -1 });
bottleSchema.index({ category: 1, status: 1, createdAt: -1 });
bottleSchema.index({ expiresAt: 1 });

const Bottle = mongoose.model("Bottle", bottleSchema);

export default Bottle;
