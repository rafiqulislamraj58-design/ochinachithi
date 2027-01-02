import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import Bottle from "../modules/bottle/models/bottle.model.js";
import { verifySecretKey } from "../utils/secretKey.js";

const protectBottleOwner = asyncHandler(async (req, res, next) => {
  const bottleId = req.params.id;
  const secretKey = req.headers["x-secret-key"];

  if (!mongoose.Types.ObjectId.isValid(bottleId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid request",
    });
  }

  if (
    typeof secretKey !== "string" ||
    secretKey.length > 100
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid or missing Secret Key",
    });
  }

  const bottle = await Bottle.findById(bottleId).select("+secretKeyHash");

  if (
    !bottle ||
    ["deleted", "expired"].includes(bottle.status) ||
    bottle.expiresAt <= new Date()
  ) {
    return res.status(404).json({
      success: false,
      message: "Bottle not found",
    });
  }

  const isOwner = verifySecretKey(
    secretKey,
    bottle.secretKeyHash
  );

  if (!isOwner) {
    return res.status(401).json({
      success: false,
      message: "Invalid or missing Secret Key",
    });
  }

  req.bottle = bottle;

  next();
});

export default protectBottleOwner;