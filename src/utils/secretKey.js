
import crypto from "node:crypto";

export const generateSecretKey = () => {
  const randomKey = crypto.randomBytes(32).toString("hex").toUpperCase();

  const groups = randomKey.match(/.{1,8}/g);

  return `OCH-${groups.join("-")}`;
};

export const hashSecretKey = (secretKey) => {
  if (typeof secretKey !== "string") {
    throw new TypeError("Secret Key must be a string");
  }

  const pepper = process.env.SECRET_KEY_PEPPER;

  if (!pepper || typeof pepper !== "string") {
    throw new Error("SECRET_KEY_PEPPER is not configured");
  }

  const normalizedKey = secretKey.trim().toUpperCase();

  const keyPattern = /^OCH(?:-[A-F0-9]{8}){8}$/;

  if (!keyPattern.test(normalizedKey)) {
    throw new Error("Invalid Secret Key format");
  }

  return crypto
    .createHmac("sha256", pepper)
    .update(normalizedKey)
    .digest("hex");
};

export const verifySecretKey = (secretKey, storedHash) => {
  if (
    typeof secretKey !== "string" ||
    typeof storedHash !== "string"
  ) {
    return false;
  }

  const normalizedKey = secretKey.trim().toUpperCase();

  const keyPattern = /^OCH(?:-[A-F0-9]{8}){8}$/;

  if (!keyPattern.test(normalizedKey)) {
    return false;
  }

  if (!/^[a-f0-9]{64}$/i.test(storedHash)) {
    return false;
  }

  const hashedKey = hashSecretKey(normalizedKey);

  return crypto.timingSafeEqual(
    Buffer.from(hashedKey, "hex"),
    Buffer.from(storedHash, "hex")
  );
};
