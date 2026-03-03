import inquirer from "inquirer";
import chalk from "chalk";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import {Server} from "../../models/Server.js"; // adjust path
import {deleteConfig} from "../../utils/file/deleteConfigFile.js"
import {updateServerStatus} from "../../repository/server/server.js"
import {removeSystemd } from "../../utils/server/wgActions.js"

/**
 * Stop WireGuard + Remove systemd service
 * @param {string} serverName
 */
async function stopAndRemoveSystemd(serverName) {
  
  try {
    await removeSystemd(serverName)
    console.log(chalk.green("✅ Systemd updated!"));
  } catch (err) {
    console.log(chalk.red(`⚠️ Error removing systemd service: ${err.message}`));
  }
}

/**
 * Main delete workflow
 */
export async function handleServerDelete() {
  console.log(chalk.cyan("\n📍 Fetching servers from DB...\n"));
  const servers = await Server.find({ status: { $ne: "deleted" } });

  if (!servers.length) {
    console.log(chalk.red("❌ No active servers found!"));
    return;
  }

  const { selectedServerId } = await inquirer.prompt([
    {
      type: "list",
      name: "selectedServerId",
      message: "Select a server to delete:",
      choices: servers.map((s) => ({
        name: `${s.name} (${s.ip})`,
        value: s._id,
      })),
    },
  ]);

  const server = servers.find((s) => s._id.toString() === selectedServerId.toString());

  if (!server) {
    console.log(chalk.red("\n❌ Server not found!"));
    return;
  }

  console.log(chalk.red(`\n⚠️ Delete Server: ${server.name}`));

  const { confirmDelete } = await inquirer.prompt([
    {
      type: "confirm",
      name: "confirmDelete",
      message: "Are you sure you want to delete this server?",
      default: false,
    },
  ]);

  if (!confirmDelete) {
    console.log(chalk.yellow("\n❌ Delete cancelled."));
    return;
  }

  // Stop & remove systemd service
  await stopAndRemoveSystemd(server.name);

  // Ask to delete config file
  const { removeConfig } = await inquirer.prompt([
    {
      type: "confirm",
      name: "removeConfig",
      message: "\nDelete WireGuard config file too?",
      default: false,
    },
  ]);

  if (removeConfig) {
    
    await deleteConfig(server.name);
  }

  // DB Handling
  const { dbDelete } = await inquirer.prompt([
    {
      type: "list",
      name: "dbDelete",
      message: "How to handle DB record?",
      choices: [
        { name: "🗑️ Permanently Delete from DB", value: "permanent" },
        { name: "📁 Mark as deleted (keep history)", value: "keep" },
        { name: "❌ Cancel", value: "cancel" },
      ],
    },
  ]);

  if (dbDelete === "cancel") {
    console.log(chalk.yellow("\n❌ Delete cancelled."));
    return;
  }

  if (dbDelete === "permanent") {
    await Server.deleteOne({ _id: server._id });
    console.log(chalk.red("\n🗑️  Server permanently deleted from DB!"));
  }

  if (dbDelete === "keep") {
    await updateServerStatus(server._id.toString(),"deleted" );
    console.log(chalk.yellow("\n📁 Server marked as deleted (record kept)."));
  }

  console.log(chalk.green("\n✅ Server deletion completed!\n"));
}
