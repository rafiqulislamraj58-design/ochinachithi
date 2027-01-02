import { rateLimit } from "express-rate-limit";

export const createSecretKeyRateLimiter = (limit = 5) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,

    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message:
          "Too many Secret Key verification attempts. Please try again after 15 minutes.",
      });
    },
  });

export const secretKeyRateLimiter = createSecretKeyRateLimiter(
  process.env.NODE_ENV === "test" ? 100 : 5
);