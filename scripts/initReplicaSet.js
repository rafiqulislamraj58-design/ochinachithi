
import mongoose from "mongoose";

try {
  await mongoose.connect(
    "mongodb://127.0.0.1:27017/admin?directConnection=true"
  );

  const result = await mongoose.connection.db.admin().command({
    replSetInitiate: {
      _id: "rs0",
      members: [
        {
          _id: 0,
          host: "127.0.0.1:27017",
        },
      ],
    },
  });

  console.log("Replica Set initialization:", result);
} catch (error) {
  console.error("Error:", error.message);
} finally {
  await mongoose.disconnect();
}
