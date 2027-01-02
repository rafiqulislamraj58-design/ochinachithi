import express from "express";
import request from "supertest";
import { describe, it, expect } from "vitest";
import { createSecretKeyRateLimiter } from "../src/middlewares/rateLimiter.js";

describe("Secret Key Rate Limiter", () => {
  it("should block requests after 5 failed attempts", async () => {
    const app = express();

    app.get(
      "/protected",
      createSecretKeyRateLimiter(5),
      (req, res) => {
        res.status(401).json({
          success: false,
          message: "Invalid Secret Key",
        });
      }
    );

    for (let i = 1; i <= 5; i++) {
      const response = await request(app).get("/protected");

      expect(response.status).toBe(401);
    }

    const blockedResponse = await request(app).get("/protected");

    expect(blockedResponse.status).toBe(429);
    expect(blockedResponse.body.success).toBe(false);
    expect(blockedResponse.body.message).toBe(
      "Too many Secret Key verification attempts. Please try again after 15 minutes."
    );
  });
});