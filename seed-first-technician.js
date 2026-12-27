"use strict";

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { models } = require("./field-service-api");

const { FieldTechnician } = models;

async function main() {
  const [emailArg, passwordArg, nameArg] = process.argv.slice(2);

  const email = (emailArg || "").trim().toLowerCase();
  const password = passwordArg || "";
  const name = nameArg || "TSB Administrator";

  if (!email || password.length < 10) {
    console.error(
      'Usage: node seed-first-technician.js "email@example.com" "StrongPasswordHere" "Full Name"'
    );
    console.error("Password must contain at least 10 characters.");
    process.exit(1);
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const existing = await FieldTechnician.findOne({ email });

  if (existing) {
    console.error("A technician with that email already exists.");
    await mongoose.disconnect();
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const technician = await FieldTechnician.create({
    name,
    email,
    passwordHash,
    role: "Admin",
    active: true,
  });

  console.log("Created field account:", {
    id: technician._id.toString(),
    name: technician.name,
    email: technician.email,
    role: technician.role,
  });

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  try {
    await mongoose.disconnect();
  } catch {}
  process.exit(1);
});
