import "dotenv/config";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import app from "../src/app.js";
import { expireBottles } from "../src/modules/bottle/jobs/bottleExpiration.job.js";

describe("Bottle API", () => {

  it("should reject oversized secret key", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing oversized secret key validation.",
      category: "hope",
      mood: "happy",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const response = await request(app)
    .post(`/api/v1/bottles/${bottleId}/access`)
    .set("x-secret-key", "A".repeat(101));

  expect(response.status).toBe(401);
  expect(response.body.success).toBe(false);
});
  beforeAll(async () => {
    if (!process.env.TEST_MONGODB_URI) {
      throw new Error("TEST_MONGODB_URI is not configured");
    }

    await mongoose.connect(process.env.TEST_MONGODB_URI);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it("should create a new bottle successfully", async () => {
    const response = await request(app)
      .post("/api/v1/bottles")
      .send({
        message: "This is my first automated bottle test.",
        category: "hope",
        mood: "happy",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Bottle created successfully");
    expect(response.body.data.bottle).toBeDefined();
    expect(response.body.data.secretKey).toMatch(/^OCH-/);
    expect(response.body.data.bottle.category).toBe("hope");
    expect(response.body.data.bottle.replyCount).toBe(0);
  });

it("should reject unknown fields during reply creation", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing unknown reply field rejection.",
      category: "friendship",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const response = await request(app)
    .post(`/api/v1/bottles/${bottleId}/replies`)
    .send({
      message: "This is a valid reply.",
      status: "hidden",
    });

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});

  it("should fetch public bottles successfully", async () => {
    const response = await request(app)
      .get("/api/v1/bottles");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.bottles).toBeDefined();
    expect(Array.isArray(response.body.data.bottles)).toBe(true);
    expect(response.body.data.pagination).toBeDefined();
  });
  it("should fetch a bottle by ID successfully", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing bottle details endpoint successfully.",
      category: "friendship",
      mood: "happy",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const response = await request(app)
    .get(`/api/v1/bottles/${bottleId}`);

  expect(response.status).toBe(200);
  expect(response.body.success).toBe(true);
  expect(response.body.data.message).toBe(
    "Testing bottle details endpoint successfully."
  );
  expect(response.body.data.secretKeyHash).toBeUndefined();
});

it("should reject invalid bottle ID", async () => {
  const response = await request(app)
    .get("/api/v1/bottles/invalid-id");

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});
it("should create a reply successfully", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing reply creation for this bottle.",
      category: "friendship",
      mood: "happy",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const response = await request(app)
    .post(`/api/v1/bottles/${bottleId}/replies`)
    .send({
      message: "I understand your feelings.",
    });

  expect(response.status).toBe(201);
  expect(response.body.success).toBe(true);
  expect(response.body.message).toBe("Reply created successfully");
  expect(response.body.data.message).toBe("I understand your feelings.");
});
it("should fetch bottle replies successfully", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing reply list endpoint successfully.",
      category: "friendship",
      mood: "happy",
    });

  const bottleId = createdBottle.body.data.bottle.id;
  const secretKey = createdBottle.body.data.secretKey;

  await request(app)
    .post(`/api/v1/bottles/${bottleId}/replies`)
    .send({
      message: "This is a test reply.",
    });

  const response = await request(app)
    .get(`/api/v1/bottles/${bottleId}/replies`)
    .set("x-secret-key", secretKey);

  expect(response.status).toBe(200);
  expect(response.body.success).toBe(true);
  expect(Array.isArray(response.body.data)).toBe(true);
  expect(response.body.data.length).toBe(1);
  expect(response.body.data[0].message).toBe("This is a test reply.");
});
it("should reject access with wrong secret key", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing wrong secret key protection.",
      category: "pain",
      mood: "sad",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const response = await request(app)
    .get(`/api/v1/bottles/${bottleId}/replies`)
    .set("x-secret-key", "OCH-INVALID-SECRET-KEY");

  expect(response.status).toBe(401);
  expect(response.body.success).toBe(false);
});
it("should reject access without secret key", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing missing secret key protection.",
      category: "pain",
      mood: "sad",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const response = await request(app)
    .get(`/api/v1/bottles/${bottleId}/replies`);

  expect(response.status).toBe(401);
  expect(response.body.success).toBe(false);
});

it("should verify bottle owner successfully", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing bottle owner verification.",
      category: "hope",
      mood: "happy",
    });

  const bottleId = createdBottle.body.data.bottle.id;
  const secretKey = createdBottle.body.data.secretKey;

  const response = await request(app)
    .post(`/api/v1/bottles/${bottleId}/access`)
    .set("x-secret-key", secretKey);

  expect(response.status).toBe(200);
  expect(response.body.success).toBe(true);
  expect(response.body.data.isOwner).toBe(true);
  expect(response.body.data.bottleId).toBe(bottleId);
});
it("should delete bottle successfully", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing bottle deletion successfully.",
      category: "regret",
      mood: "sad",
    });

  const bottleId = createdBottle.body.data.bottle.id;
  const secretKey = createdBottle.body.data.secretKey;

  const response = await request(app)
    .delete(`/api/v1/bottles/${bottleId}`)
    .set("x-secret-key", secretKey);

  expect(response.status).toBe(200);
  expect(response.body.success).toBe(true);
  expect(response.body.message).toBe("Bottle deleted successfully");

  const detailsResponse = await request(app)
    .get(`/api/v1/bottles/${bottleId}`);

  expect(detailsResponse.status).toBe(404);
});

it("should delete bottle reply successfully", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing bottle reply deletion successfully.",
      category: "friendship",
      mood: "happy",
    });

  const bottleId = createdBottle.body.data.bottle.id;
  const secretKey = createdBottle.body.data.secretKey;

  const createdReply = await request(app)
    .post(`/api/v1/bottles/${bottleId}/replies`)
    .send({
      message: "This reply will be deleted.",
    });

  const replyId = createdReply.body.data.id;

  const response = await request(app)
    .delete(`/api/v1/bottles/${bottleId}/replies/${replyId}`)
    .set("x-secret-key", secretKey);

  expect(response.status).toBe(200);
  expect(response.body.success).toBe(true);
  expect(response.body.message).toBe("Bottle reply deleted successfully");

  const bottleResponse = await request(app)
    .get(`/api/v1/bottles/${bottleId}`);

  expect(bottleResponse.body.data.replyCount).toBe(0);
});
it("should reject replies after reaching maximum limit", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing maximum reply limit functionality.",
      category: "hope",
      mood: "happy",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  for (let i = 1; i <= 5; i++) {
    const response = await request(app)
      .post(`/api/v1/bottles/${bottleId}/replies`)
      .send({
        message: `This is test reply number ${i}.`,
      });

    expect(response.status).toBe(201);
  }

  const sixthReply = await request(app)
    .post(`/api/v1/bottles/${bottleId}/replies`)
    .send({
      message: "This is the sixth reply.",
    });

  expect(sixthReply.status).toBe(409);
  expect(sixthReply.body.success).toBe(false);
});

it("should reject access to an expired bottle", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing expired bottle access behavior.",
      category: "life-story",
      mood: "sad",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const Bottle = (await import("../src/modules/bottle/models/bottle.model.js")).default;

  await Bottle.findByIdAndUpdate(bottleId, {
    $set: {
      expiresAt: new Date(Date.now() - 1000),
    },
  });

  const response = await request(app)
    .get(`/api/v1/bottles/${bottleId}`);

  expect(response.status).toBe(404);
  expect(response.body.success).toBe(false);
  expect(response.body.message).toBe("Bottle not found");
});

it("should exclude expired bottles from public list", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "This expired bottle should not appear publicly.",
      category: "regret",
      mood: "sad",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const Bottle = (await import("../src/modules/bottle/models/bottle.model.js")).default;

  await Bottle.findByIdAndUpdate(bottleId, {
    $set: {
      expiresAt: new Date(Date.now() - 1000),
    },
  });

  const response = await request(app)
    .get("/api/v1/bottles");

  expect(response.status).toBe(200);

  const expiredBottle = response.body.data.bottles.find(
    (bottle) => bottle._id === bottleId
  );

  expect(expiredBottle).toBeUndefined();
});

it("should return correct pagination data", async () => {
  const response = await request(app)
    .get("/api/v1/bottles?page=1&limit=2");

  expect(response.status).toBe(200);
  expect(response.body.success).toBe(true);
  expect(response.body.data.pagination).toBeDefined();
  expect(response.body.data.pagination.page).toBe(1);
  expect(response.body.data.pagination.limit).toBe(2);
  expect(response.body.data.pagination.total).toBeGreaterThanOrEqual(0);
  expect(response.body.data.pagination.totalPages).toBeGreaterThanOrEqual(0);
  expect(response.body.data.bottles.length).toBeLessThanOrEqual(2);
});
it("should filter public bottles by category", async () => {
  const response = await request(app)
    .get("/api/v1/bottles?category=love");

  expect(response.status).toBe(200);
  expect(response.body.success).toBe(true);

  response.body.data.bottles.forEach((bottle) => {
    expect(bottle.category).toBe("love");
  });
});

it("should reject invalid bottle category", async () => {
  const response = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing invalid category validation.",
      category: "invalid-category",
      mood: "sad",
    });

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});
it("should reject deletion with invalid reply ID", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing invalid reply ID deletion.",
      category: "friendship",
      mood: "happy",
    });

  const bottleId = createdBottle.body.data.bottle.id;
  const secretKey = createdBottle.body.data.secretKey;

  const response = await request(app)
    .delete(`/api/v1/bottles/${bottleId}/replies/invalid-reply-id`)
    .set("x-secret-key", secretKey);

  expect(response.status).toBe(404);
  expect(response.body.success).toBe(false);
});

it("should reject reply with invalid message", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing reply message validation.",
      category: "hope",
      mood: "happy",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const response = await request(app)
    .post(`/api/v1/bottles/${bottleId}/replies`)
    .send({
      message: "A",
    });

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});

it("should reject reply without message", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing missing reply message validation.",
      category: "friendship",
      mood: "happy",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const response = await request(app)
    .post(`/api/v1/bottles/${bottleId}/replies`)
    .send({});

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});

it("should reject malformed secret key", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing malformed secret key validation.",
      category: "hope",
      mood: "happy",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const response = await request(app)
    .post(`/api/v1/bottles/${bottleId}/access`)
    .set("x-secret-key", "INVALID-SECRET-KEY");

  expect(response.status).toBe(401);
  expect(response.body.success).toBe(false);
});
it("should reject access to a deleted bottle", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing deleted bottle access security.",
      category: "regret",
      mood: "sad",
    });

  const bottleId = createdBottle.body.data.bottle.id;
  const secretKey = createdBottle.body.data.secretKey;

  const Bottle = (await import("../src/modules/bottle/models/bottle.model.js")).default;

  await Bottle.findByIdAndUpdate(bottleId, {
    $set: {
      status: "deleted",
    },
  });

  const response = await request(app)
    .post(`/api/v1/bottles/${bottleId}/access`)
    .set("x-secret-key", secretKey);

  expect(response.status).toBe(404);
  expect(response.body.success).toBe(false);
});

it("should automatically expire bottles after expiration job runs", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing automatic bottle expiration job.",
      category: "life-story",
      mood: "sad",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const Bottle = (await import("../src/modules/bottle/models/bottle.model.js")).default;

  await Bottle.findByIdAndUpdate(bottleId, {
    $set: {
      expiresAt: new Date(Date.now() - 1000),
    },
  });

  await expireBottles();

  const expiredBottle = await Bottle.findById(bottleId);

  expect(expiredBottle.status).toBe("expired");
});

it("should not expire hidden bottles", async () => {
  const createdBottle = await request(app)
    .post("/api/v1/bottles")
    .send({
      message: "Testing hidden bottle expiration behavior.",
      category: "hope",
      mood: "happy",
    });

  const bottleId = createdBottle.body.data.bottle.id;

  const Bottle = (await import("../src/modules/bottle/models/bottle.model.js")).default;

  await Bottle.findByIdAndUpdate(bottleId, {
    $set: {
      status: "hidden",
      expiresAt: new Date(Date.now() - 1000),
    },
  });

  await expireBottles();

  const hiddenBottle = await Bottle.findById(bottleId);

  expect(hiddenBottle.status).toBe("hidden");
});


});