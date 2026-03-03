#!/usr/bin/env node
import { Command } from "commander";
import chalk from "chalk";
import mongoose from "mongoose";
import dotenv from 'dotenv';

import {printBanner} from "./utils/banner.js"

import { connectDB } from "./config/db.js";

// Commands
import genServer from "./commands/genServer.js";
import listServers from "./commands/listServers.js";
import {manageServer} from "./commands/server/manageSever.js"
import server from "./commands/server/index.js";
import role from "./commands/roles/role.js";
import client from "./commands/client/index.js";
import policy from "./commands/policy/index.js";
import firewall from "./commands/firewall/index.js";


dotenv.config();
const program = new Command();
printBanner()


program
  .name("wgtool")
  .description("WireGuard RBAC management CLI")
  .version("1.0.0");

// 🔹 Before any command runs
program.hook("preAction", async () => {
  console.log(chalk.blue("\n🔗 Connecting to MongoDB..."));

  try {
    await connectDB();
    console.log(chalk.green("✅ MongoDB Connected"));
  } catch (err) {
    console.error(chalk.red("❌ Failed to connect to MongoDB"));
    console.error(err.message);
    process.exit(1);
  }
});

// 🔹 After a command completes (success or failure)
program.hook("postAction", async () => {
  console.log(chalk.yellow("\n🔌 Disconnecting DB..."));
  try {
    await mongoose.connection.close();
    console.log(chalk.green("✅ DB Disconnected"));
  } catch (err) {
    console.error(chalk.red("⚠️ Error during DB disconnect"));
  } finally {
    process.exit(0);
  }
});

// ✅ Register commands
program.addCommand(genServer);
program.addCommand(listServers);
program.addCommand(manageServer)


program.addCommand(server)
program.addCommand(client)
program.addCommand(role)
program.addCommand(policy)
program.addCommand(firewall)

program.configureOutput({
  outputError: (str, write) => {
    write(chalk.red(`\n🚨 ERROR: ${str}\n`));
  },
});

// Catch unhandled promise rejections & unexpected errors
process.on("unhandledRejection", (err) => {
  console.error(chalk.red("\n🔥 Unhandled Promise Rejection:"), err);
  process.exit(1);
});

process.on("uncaughtException", (err) => {
  console.error(chalk.red("\n💥 Uncaught Exception:"), err);
  process.exit(1);
});

// Run Program
program.parse(process.argv);
