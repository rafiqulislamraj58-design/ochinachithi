
import mongoose from "mongoose";

try {
  await mongoose.connect(
    "mongodb://127.0.0.1:27017/admin?directConnection=true"
  );

  const result = await mongoose.connection.db.admin().command({
    replSetGetStatus: 1,
  });

  console.log("Replica Set:", result.set);
  console.log(
    "Member State:",
    result.members.map((member) => ({
      name: member.name,
      state: member.stateStr,
    }))
  );
} catch (error) {
  console.error("Error:", error.message);
} finally {
  await mongoose.disconnect();
}
