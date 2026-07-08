import { existsSync, readFileSync } from "fs";
import { resolve } from "path";
import mongoose from "mongoose";

function loadEnvLocal(): void {
  const envPath = resolve(process.cwd(), ".env.local");

  if (!existsSync(envPath)) {
    return;
  }

  for (const line of readFileSync(envPath, "utf-8").split("\n")) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

async function main(): Promise<void> {
  loadEnvLocal();

  const { connectMongoDB } = await import("../lib/mongodb");

  await connectMongoDB();

  const collection = mongoose.connection.collection("healthcheck");
  const testDoc = {
    message: "Learnix MongoDB healthcheck",
    createdAt: new Date(),
  };

  const insertResult = await collection.insertOne(testDoc);
  const found = await collection.findOne({ _id: insertResult.insertedId });

  if (!found) {
    throw new Error("Failed to read back healthcheck document");
  }

  console.log("MongoDB healthcheck passed");
  console.log("Inserted and read document:", found);

  await mongoose.disconnect();
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error("MongoDB healthcheck failed:", error);
    process.exit(1);
  });
