import dotenv from "dotenv";
import { describe, it, expect } from "vitest";

dotenv.config();

import {
  generateSecretKey,
  hashSecretKey,
  verifySecretKey,
} from "../src/utils/secretKey.js";

describe("Secret Key Utility", () => {
  it("should generate a valid Secret Key", () => {
    const secretKey = generateSecretKey();

    expect(secretKey).toMatch(
      /^OCH(?:-[A-F0-9]{8}){8}$/
    );
  });

  it("should generate unique Secret Keys", () => {
    const firstKey = generateSecretKey();
    const secondKey = generateSecretKey();

    expect(firstKey).not.toBe(secondKey);
  });

  it("should generate a valid HMAC hash", () => {
  const secretKey = generateSecretKey();
  const hash = hashSecretKey(secretKey);

  expect(hash).toMatch(/^[a-f0-9]{64}$/);
});

it("should generate the same hash for the same Secret Key", () => {
  const secretKey = generateSecretKey();

  const firstHash = hashSecretKey(secretKey);
  const secondHash = hashSecretKey(secretKey);

  expect(firstHash).toBe(secondHash);
});
it("should verify a valid Secret Key", () => {
  const secretKey = generateSecretKey();
  const hash = hashSecretKey(secretKey);

  expect(verifySecretKey(secretKey, hash)).toBe(true);
});

it("should reject an incorrect Secret Key", () => {
  const secretKey = generateSecretKey();
  const wrongSecretKey = generateSecretKey();
  const hash = hashSecretKey(secretKey);

  expect(verifySecretKey(wrongSecretKey, hash)).toBe(false);
});

it("should reject an invalid Secret Key format", () => {
  const hash = hashSecretKey(generateSecretKey());

  expect(verifySecretKey("INVALID-KEY", hash)).toBe(false);
});
it("should reject non-string Secret Key", () => {
  expect(verifySecretKey(null, "a".repeat(64))).toBe(false);
  expect(verifySecretKey(12345, "a".repeat(64))).toBe(false);
});

it("should reject an invalid stored hash", () => {
  const secretKey = generateSecretKey();

  expect(verifySecretKey(secretKey, "invalid-hash")).toBe(false);
  expect(verifySecretKey(secretKey, "a".repeat(63))).toBe(false);
});

it("should reject invalid input during hashing", () => {
  expect(() => hashSecretKey(null)).toThrow(TypeError);
  expect(() => hashSecretKey(12345)).toThrow(TypeError);
});
});
