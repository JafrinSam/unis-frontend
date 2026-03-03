import { Command } from "commander";
import chalk from "chalk";
import fs from "fs";
import inquirer from "inquirer";
import { exec } from "child_process";
import { FirewallState } from "../../models/FirewallState.js";
import { selectServer } from "../../utils/client/selectServer.js";
import { clearSnapshots } from "../../repository/firewall/snapshot.js";

function run(cmd) {
  return new Promise((resolve, reject) =>
    exec(`sudo ${cmd}`, (err, stdout, stderr) =>
      err ? reject(stderr || err.message) : resolve(stdout?.trim())
    )
  );
}

export async function removeFirewallAction() {
  const server = await selectServer();
  if (!server) return;

  const iface = server.name;

  const confirm = (
    await inquirer.prompt([
      {
        type: "confirm",
        name: "confirm",
        message: `⚠ Remove ONLY firewall rules for "${iface}"? (Safe)`,
        default: false,
      },
    ])
  ).confirm;

  if (!confirm) return console.log(chalk.yellow("\n🚪 Cancelled.\n"));

  // Load firewall state from DB
  const state = await FirewallState.findOne({ iface }).lean();
  if (!state || !state.currentRules || state.currentRules.length === 0) {
    console.log(chalk.yellow(`\n⚠ No firewall rules found in DB for ${iface}, nothing to remove.\n`));
    return;
  }

  console.log(chalk.blue(`\n🧹 Removing rules for ${iface}...\n`));

  for (const rule of state.currentRules) {
    const deleteCmd = rule
      .replace("add rule", "delete rule")
      .replace("add chain", "delete chain")
      .replace("add table", "delete table")
      .replace("add", "delete");

    try {
      await run(`nft ${deleteCmd}`);
      console.log(chalk.red(" - " + deleteCmd));
    } catch (_) {
      // ignore failures for rules that no longer exist
    }
  }

  // Remove stored firewall snapshots
  await clearSnapshots(iface);

  // Clear DB state
  await FirewallState.deleteOne({ iface });

  console.log(chalk.green(`\n✅ Firewall removed for ${iface} (chains & rules only for this VPN kept isolated).`));
  console.log(chalk.green("🔥 System firewall remains intact.\n"));
}

export default new Command("remove")
  .description("Safely remove nft firewall rules for selected VPN interface")
  .action(removeFirewallAction);
