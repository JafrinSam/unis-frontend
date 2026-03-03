import mongoose from "mongoose";
import chalk from "chalk";

const MONGO_URI = "mongodb://127.0.0.1:27017/wgtool";

export async function connectDB() {
  try {
    if (mongoose.connection.readyState === 1) return; // already connected
    await mongoose.connect(MONGO_URI);
    console.log(chalk.green("✅ Connected to MongoDB"));
  } catch (err) {
    console.error(chalk.red("❌ MongoDB connection failed"), err);
    process.exit(1);
  }
}
