import cron from "node-cron";
import Bottle from "../models/bottle.model.js";

export const expireBottles = async () => {
  try {
    const result = await Bottle.updateMany(
      {
        status: { $in: ["active", "replied"] },
        expiresAt: { $lte: new Date() },
      },
      {
        $set: { status: "expired" },
      }
    );

    if (result.modifiedCount > 0) {
      console.log(`${result.modifiedCount} bottles expired successfully`);
    }
  } catch (error) {
    console.error("Bottle expiration job failed:", error.message);
  }
};

const startBottleExpirationJob = () => {
  void expireBottles();

  const task = cron.schedule("*/5 * * * *", expireBottles);

  console.log("Bottle expiration job started");

  return task;
};

export default startBottleExpirationJob;