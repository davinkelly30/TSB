require("dotenv").config();
const mongoose = require("mongoose");
const { models } = require("./field-service-api");

const { FieldTechnician } = models;

async function main() {
  await mongoose.connect(process.env.MONGO_URI);

  const result = await FieldTechnician.deleteOne({
    email: "your_actual_email",
  });

  console.log("Deleted:", result.deletedCount);

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);

  try {
    await mongoose.disconnect();
  } catch {}

  process.exit(1);
});
