import inquirer from "inquirer";
import chalk from "chalk";
import { exec } from "child_process";
import { startWG, stopWG, restartWG, statusWG, enableAutoStart, disableAutoStart } from "../../../utils/server/wgActions.js";
import {Server} from "../../../models/Server.js"; // <-- Your DB model
import {updateServerStatus} from "../../../repository/server/server.js"

function run(cmd) {
  return new Promise((resolve) => {
    exec(cmd, (error, stdout) => {
      resolve(!error && stdout.trim());
    });
  });
}

/**
 * Check if WireGuard interface is running
 */
async function isRunning(iface) {
  const result = await run(`sudo wg show ${iface}`);
  return Boolean(result);
}

/**
 * CLI: Manage WireGuard Servers
 */
export async function manageWGServers() {
  console.log(chalk.blue("\n🔍 Fetching servers..."));

  const servers = await Server.find({});
  if (!servers.length) {
    console.log(chalk.red("No servers found in DB."));
    return;
  }

  // Cross-check status
  for (let srv of servers) {
    const running = await isRunning(srv.iface);
    if (running && srv.status !== "active") {
      srv.status = "active";
      await srv.save();
    } else if (!running && srv.status !== "inactive") {
      srv.status = "inactive";
      await srv.save();
    }
  }

  const choices = servers.map((srv) => ({
    name: `${srv.name}  - ${srv.status === "active" ? chalk.green("ACTIVE") : chalk.red("INACTIVE")}`,
    value: srv,
  }));

  // 1. Select server
  const { selectedServer } = await inquirer.prompt([
    {
      type: "list",
      name: "selectedServer",
      message: "Select a WireGuard server to manage:",
      choices,
    },
  ]);

  // 2. Select action
  const { action } = await inquirer.prompt([
    {
      type: "list",
      name: "action",
      message: `Choose action for ${selectedServer.name}:`,
      choices: [
        { name: "Start Server", value: "start" },
        { name: "Stop Server", value: "stop" },
        { name: "Restart Server", value: "restart" },
        { name: "Show Status", value: "status" },
        { name: "Enable Auto-Start", value: "enableAuto" },
        { name: "Disable Auto-Start", value: "disableAuto" },
        { name: chalk.yellow("Exit"), value: "exit" },
      ],
    },
  ]);

  // 3. Execute action
  switch (action) {
    case "start":
      await startWG(selectedServer.name);
      await updateServerStatus(selectedServer._id.toString() ,"active");
      await askEnableAutoStart(selectedServer.name)
      break;

    case "stop":
      await stopWG(selectedServer.name);
      await updateServerStatus(selectedServer._id.toString() ,"inactive");
      await askDisableAutoStart(selectedServer.name)
      break;

    case "restart":
      await restartWG(selectedServer.name);
      await updateServerStatus(selectedServer._id.toString() ,"active");
      await askEnableAutoStart(selectedServer.name)
      break;

    case "status":
      await statusWG(selectedServer.name);
      break;

    case "enableAuto":
      await enableAutoStart(selectedServer.name);
      break;

    case "disableAuto":
      await disableAutoStart(selectedServer.name);
      break;

    case "exit":
      console.log(chalk.yellow("👋 Exiting..."));
      return;

    default:
      console.log(chalk.red("Invalid action."));
  }

  console.log(chalk.green("\n✅ Action completed!\n"));
}

/**
 * Ask if user wants to enable auto-start
 */
async function askEnableAutoStart(iface) {
  const { enable } = await inquirer.prompt([
    {
      type: "confirm",
      name: "enable",
      message: `Do you want to ENABLE auto-start for "${iface}" on boot?`,
      default: false,
    },
  ]);

  if (enable) await enableAutoStart(iface);
}

/**
 * Ask if user wants to disable auto-start
 */
async function askDisableAutoStart(iface) {
  const { disable } = await inquirer.prompt([
    {
      type: "confirm",
      name: "disable",
      message: `Do you want to DISABLE auto-start for "${iface}" on boot?`,
      default: false,
    },
  ]);

  if (disable) await disableAutoStart(iface);
}
