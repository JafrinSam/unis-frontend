// commands/firewall/rollback.js
import { Command } from "commander";
import inquirer from "inquirer";
import { selectServer } from "../../utils/client/selectServer.js";
import { getSnapshotHistory } from "../../repository/firewall/snapshot.js";
import chalk from "chalk";
import fs from "fs";
import { execSync } from "child_process";

export async function rollbackFirewallAction() {
    const server = await selectServer();
    if (!server) return;

    const history = await getSnapshotHistory(server.name, 10);
    if (!history.length) return console.log(chalk.red("\n❌ No snapshots found.\n"));

    const { snap } = await inquirer.prompt([
      {
        type: "list",
        name: "snap",
        message: "Select snapshot to rollback to:",
        choices: history.map(s => ({
          name: `${s.appliedAt.toLocaleString()}  (${s.checksum.slice(0, 8)}...)`,
          value: s
        }))
      }
    ]);

    const file = `/etc/nftables.d/wg-${server.name}.nft`;
    fs.writeFileSync(file, snap.script, { mode: 0o644 });

    execSync(`nft -f ${file}`, { stdio: "inherit" });

    console.log(chalk.green("\n✅ Rollback applied successfully.\n"));
  }


export default new Command("rollback")
  .description("Rollback firewall to previous version")
  .action(rollbackFirewallAction);
