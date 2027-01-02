import { Router } from "express";

import {
  createBottleController,
  getPublicBottlesController,
  getBottleByIdController,
  createBottleReplyController,
  getBottleRepliesController,
  deleteBottleController,
  deleteBottleReplyController,
  verifyBottleOwnerController,
} from "../controllers/bottle.controller.js";

import validate from "../../../middlewares/validate.js";
import protectBottleOwner from "../../../middlewares/ownerAuth.js";
import { secretKeyRateLimiter } from "../../../middlewares/rateLimiter.js";

import {
  createBottleSchema,
  createBottleReplySchema,
} from "../validations/bottle.validation.js";

const router = Router();

router.post(
  "/",
  validate(createBottleSchema),
  createBottleController
);

router.get("/", getPublicBottlesController);

router.post(
  "/:id/access",
  secretKeyRateLimiter,
  protectBottleOwner,
  verifyBottleOwnerController
);

router.get(
  "/:id/replies",
  secretKeyRateLimiter,
  protectBottleOwner,
  getBottleRepliesController
);

router.delete(
  "/:id/replies/:replyId",
  secretKeyRateLimiter,
  protectBottleOwner,
  deleteBottleReplyController
);

router.delete(
  "/:id",
  secretKeyRateLimiter,
  protectBottleOwner,
  deleteBottleController
);

router.get("/:id", getBottleByIdController);

router.post(
  "/:id/replies",
  validate(createBottleReplySchema),
  createBottleReplyController
);

export default router;