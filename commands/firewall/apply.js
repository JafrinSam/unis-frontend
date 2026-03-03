// commands/firewall/apply.js
import { Command } from "commander";
import chalk from "chalk";
import fs from "fs";
import inquirer from "inquirer";
import { execSync } from "child_process";
import gradient from "gradient-string";


import { selectServer } from "../../utils/client/selectServer.js";
import { getPolicy } from "../../repository/policy/policy.js";
import { generateNFTPolicy } from "../../utils/firewall/nftables/generator.js";
import { getLatestSnapshot, saveSnapshot } from "../../repository/firewall/snapshot.js";
import { enableFirewallPersistence } from "../../utils/firewall/nftables/enablePersistence.js";
import { FirewallState } from "../../models/FirewallState.js";
import { ensureNftablesInstalled } from "../../utils/firewall/nftables/checkInstall.js";

import boxen from "boxen";

export async function applyFirewallAction() {

    const server = await selectServer();
    if (!server) return;

  const policy = await getPolicy(server.name);
    if (!policy) return console.log(chalk.red("\n❌ No firewall policy found.\n"));

    const { script, checksum } = generateNFTPolicy(server.name, policy);
    const last = await getLatestSnapshot(server.name);

    const changed = !last || last.checksum !== checksum;
    // ✅ Drift detection
    if (last && last.checksum === checksum) {
      console.log(chalk.yellow("\n⚠ No changes — firewall already up-to-date.\n"));
    } else {
      // ✅ Save and apply .nft file


    console.log(
      boxen(
        changed
          ? gradient("yellow", "orange")("⚠ FIREWALL CHANGES DETECTED")
          : gradient("green", "cyan")("✅ FIREWALL IS UP TO DATE"),
        { padding: 1, borderColor: changed ? "yellow" : "green", borderStyle: "bold" }
      )
    );

    console.log(gradient("cyan", "white")(`\n🔥 Server:`), chalk.bold(server.name));
    console.log(gradient("cyan", "white")(`🔐 Policy Hash:`), chalk.bold(checksum));
    console.log(chalk.gray("──────────────────────────────────────────────\n"));

    // Colorize nft lines
    const pretty = script
      .split("\n")
      .map(line => {
        if (line.startsWith("table")) return chalk.magentaBright(line);
        if (line.startsWith("chain")) return chalk.cyanBright(line);
        if (line.includes("accept")) return chalk.green(line);
        if (line.includes("drop") || line.includes("reject")) return chalk.red(line);
        if (line.startsWith("#")) return chalk.gray(line);
        return line;
      })
      .join("\n");

    console.log(pretty);
    console.log(chalk.gray("\n──────────────────────────────────────────────\n"));

      await ensureNftablesInstalled();

      const file = `/etc/nftables.d/wg-${server.name}.nft`;
      fs.writeFileSync(file, script, { mode: 0o644 });

      console.log(chalk.blue(`\n🔧 Applying firewall rules...`));
      execSync(`sudo nft -e -f ${file}`, { stdio: "inherit" });

      await saveSnapshot(server.name, checksum, script);
      console.log(chalk.green(`\n✅ Firewall applied & snapshot stored.\n`));
    }

    await FirewallState.findOneAndUpdate(
      { iface: server.name },
      { iface: server.name, currentRules: script.split("\n"), checksum },
      { upsert: true }
    );
    // ✅ Ask if persistence should be enabled
    const { makePersistent } = await inquirer.prompt([
      {
        type: "confirm",
        name: "makePersistent",
        message: "Enable persistence so rules survive reboot?",
        default: true
      }
    ]);

    if (makePersistent) {
      await enableFirewallPersistence();
    } else {
      console.log(chalk.yellow("\n⚠ Persistence skipped. Rules will reset after reboot.\n"));
    }
}

export default new Command("apply")
  .description("Apply NFT firewall rules for a server")
  .action(applyFirewallAction);
