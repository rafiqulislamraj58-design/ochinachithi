
import asyncHandler from "../../../utils/asyncHandler.js";

import {
  createBottle,
  getPublicBottles,
  getBottleById,
  createBottleReply,
  getBottleReplies,
  deleteBottle,
  deleteBottleReply,
} from "../services/bottle.service.js";
export const createBottleController = asyncHandler(
  async (req, res) => {
    const result = await createBottle(req.body);

    res.status(201).json({
      success: true,
      message: "Bottle created successfully",
      data: result,
    });
  }
);

export const getPublicBottlesController = asyncHandler(
  async (req, res) => {
    const result = await getPublicBottles(req.query);

    res.status(200).json({
      success: true,
      message: "Public bottles fetched successfully",
      data: result,
    });
  }
);

export const getBottleByIdController = asyncHandler(
  async (req, res) => {
    const bottle = await getBottleById(req.params.id);

    res.status(200).json({
      success: true,
      message: "Bottle fetched successfully",
      data: bottle,
    });
  }
);

export const createBottleReplyController = asyncHandler(
  async (req, res) => {
    const reply = await createBottleReply(
      req.params.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Reply created successfully",
      data: reply,
    });
  }
);

export const getBottleRepliesController = asyncHandler(
  async (req, res) => {
    const replies = await getBottleReplies(req.params.id);

    res.status(200).json({
      success: true,
      message: "Bottle replies fetched successfully",
      data: replies,
    });
  }
);

export const deleteBottleController = asyncHandler(
  async (req, res) => {
    await deleteBottle(req.params.id);

    res.status(200).json({
      success: true,
      message: "Bottle deleted successfully",
    });
  }
);
export const deleteBottleReplyController = asyncHandler(
  async (req, res) => {
    await deleteBottleReply(
      req.params.id,
      req.params.replyId
    );

    res.status(200).json({
      success: true,
      message: "Bottle reply deleted successfully",
    });
  }
);

export const verifyBottleOwnerController = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Bottle owner verified successfully",
    data: {
      bottleId: req.bottle._id,
      isOwner: true,
      status: req.bottle.status,
    },
  });
});

