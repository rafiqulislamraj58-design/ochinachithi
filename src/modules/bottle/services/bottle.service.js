
import Bottle from "../models/bottle.model.js";
import BottleReply from "../models/bottleReply.model.js";
import mongoose from "mongoose";

import {
  generateSecretKey,
  hashSecretKey,
} from "../../../utils/secretKey.js";

const validateObjectId = (
  id,
  message = "Invalid Bottle ID",
  statusCode = 400
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
  }
};

export const createBottle = async (payload) => {
  const secretKey = generateSecretKey();
  const secretKeyHash = hashSecretKey(secretKey);

  const expiresAt = new Date(
    Date.now() + 90 * 24 * 60 * 60 * 1000
  );

  const bottle = await Bottle.create({
    message: payload.message,
    category: payload.category,
    mood: payload.mood || null,
    secretKeyHash,
    expiresAt,
  });

  return {
    bottle: {
      id: bottle._id,
      message: bottle.message,
      category: bottle.category,
      mood: bottle.mood,
      status: bottle.status,
      replyCount: bottle.replyCount,
      expiresAt: bottle.expiresAt,
      createdAt: bottle.createdAt,
    },
    secretKey,
  };
};

export const getPublicBottles = async (query = {}) => {
  const requestedPage = Number(query.page);
  const requestedLimit = Number(query.limit);

  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const limit =
    Number.isSafeInteger(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 50)
      : 10;

  const skip = (page - 1) * limit;

  if (!Number.isSafeInteger(skip) || skip > 100000) {
    const error = new Error("Requested page is too large");
    error.statusCode = 400;
    throw error;
  }

  const filter = {
    status: { $in: ["active", "replied"] },
    expiresAt: { $gt: new Date() },
  };

  if (query.category) {
    filter.category = query.category;
  }

  const [bottles, total] = await Promise.all([
    Bottle.find(filter)
      .select("message category mood status replyCount createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Bottle.countDocuments(filter),
  ]);

  return {
    bottles,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getBottleById = async (bottleId) => {
  validateObjectId(bottleId);

  const bottle = await Bottle.findOne({
    _id: bottleId,
    status: { $in: ["active", "replied"] },
    expiresAt: { $gt: new Date() },
  }).select(
    "message category mood status replyCount createdAt expiresAt"
  );

  if (!bottle) {
    const error = new Error("Bottle not found");
    error.statusCode = 404;
    throw error;
  }

  return bottle;
};

export const createBottleReply = async (bottleId, payload) => {
  validateObjectId(bottleId);

  const session = await mongoose.startSession();

  let createdReply;

  try {
    await session.withTransaction(async () => {
      const bottle = await Bottle.findOneAndUpdate(
        {
          _id: bottleId,
          status: { $in: ["active", "replied"] },
          expiresAt: { $gt: new Date() },
          replyCount: { $lt: 5 },
        },
        {
          $inc: { replyCount: 1 },
          $set: { status: "replied" },
        },
        {
          returnDocument: "after",
          session,
        }
      );

      if (!bottle) {
        const error = new Error(
          "Bottle not found, expired, or reply limit reached"
        );
        error.statusCode = 409;
        throw error;
      }

      const [reply] = await BottleReply.create(
        [
          {
            bottleId,
            message: payload.message,
          },
        ],
        { session }
      );

      createdReply = reply;
    });
  } finally {
    await session.endSession();
  }

    return {
    id: createdReply._id,
    bottleId: createdReply.bottleId,
    message: createdReply.message,
    status: createdReply.status,
    createdAt: createdReply.createdAt,
  };
};

export const getBottleReplies = async (bottleId) => {
  validateObjectId(bottleId);

  const replies = await BottleReply.find({
    bottleId,
    status: "active",
  })
    .select("bottleId message status createdAt updatedAt")
    .sort({ createdAt: -1 })
    .lean();

  return replies;
};

export const deleteBottle = async (bottleId) => {
  validateObjectId(bottleId);

  const bottle = await Bottle.findOneAndUpdate(
    {
      _id: bottleId,
      status: { $nin: ["deleted", "expired"] },
    },
    {
      $set: { status: "deleted" },
    },
    {
      returnDocument: "after",
    }
  ).select("_id status");

  if (!bottle) {
    const error = new Error("Bottle not found or already deleted");
    error.statusCode = 404;
    throw error;
  }

  return {
    id: bottle._id,
    status: bottle.status,
  };
};

export const deleteBottleReply = async (bottleId, replyId) => {
  validateObjectId(bottleId);
  validateObjectId(replyId, "Reply not found", 404);

  const session = await mongoose.startSession();

  try {
    let deletedReply;

    await session.withTransaction(async () => {
      const reply = await BottleReply.findOneAndUpdate(
        {
          _id: replyId,
          bottleId,
          status: "active",
        },
        {
          $set: { status: "deleted" },
        },
        {
          returnDocument: "after",
          session,
        }
      );

      if (!reply) {
        const error = new Error("Reply not found or already deleted");
        error.statusCode = 404;
        throw error;
      }

      const bottle = await Bottle.findOne({
        _id: bottleId,
      }).session(session);

      if (!bottle || bottle.replyCount < 1) {
        const error = new Error("Bottle reply count is invalid");
        error.statusCode = 409;
        throw error;
      }

      const update = {
        $inc: { replyCount: -1 },
      };

      if (bottle.replyCount === 1 && bottle.status === "replied") {
        update.$set = { status: "active" };
      }

      const result = await Bottle.updateOne(
        {
          _id: bottleId,
          replyCount: { $gt: 0 },
        },
        update,
        { session }
      );

      if (result.matchedCount !== 1) {
        const error = new Error("Bottle reply count update failed");
        error.statusCode = 409;
        throw error;
      }

      deletedReply = reply;
    });

    return {
      id: deletedReply._id,
      bottleId: deletedReply.bottleId,
      status: deletedReply.status,
      updatedAt: deletedReply.updatedAt,
    };
  } finally {
    await session.endSession();
  }
};
