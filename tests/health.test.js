import "dotenv/config";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import app from "../src/app.js";

describe("Health Check API", () => {
  beforeAll(async () => {
    if (!process.env.TEST_MONGODB_URI) {
      throw new Error("TEST_MONGODB_URI is not configured");
    }

    await mongoose.connect(process.env.TEST_MONGODB_URI);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it("should return API health status", async () => {
    const response = await request(app)
      .get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.database).toBe("connected");
  });
});