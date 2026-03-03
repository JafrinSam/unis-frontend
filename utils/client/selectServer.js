import inquirer from "inquirer";
import chalk from "chalk";
import { Server } from "../../models/Server.js";

/**
 * Prompt user to select a VPN server from DB
 * @returns {Promise<Object>} Selected Server Document
 */
export async function selectServer() {
  const servers = await Server.find({ status: { $ne: "deleted" } }).lean();

  if (!servers.length) {
    console.log(chalk.red("\n❌ No servers found in database.\n"));
    return null;
  }

  // Format list for UI
  const choices = servers.map(s => ({
    name: `${s.name}   (${s.ip}:${s.listenPort})   [${s.status}]`,
    value: s
  }));

  const { selected } = await inquirer.prompt([
    {
      type: "list",
      name: "selected",
      message: "Select a WireGuard server:",
      choices,
      pageSize: 10
    }
  ]);

  return selected;
}
