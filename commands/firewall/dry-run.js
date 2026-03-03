import { Command } from "commander";
import chalk from "chalk";
import boxen from "boxen";
import gradient from "gradient-string";
import { selectServer } from "../../utils/client/selectServer.js";
import { getPolicy } from "../../repository/policy/policy.js";
import { generateNFTPolicy } from "../../utils/firewall/nftables/generator.js";
import { getLatestSnapshot } from "../../repository/firewall/snapshot.js";
import inquirer from "inquirer";
import fs from "fs";

export async function dryRunFirewallAction() {
    const server = await selectServer();
    if (!server) return;

    const policy = await getPolicy(server.name);
    if (!policy) return console.log(chalk.red("\n❌ No policy found.\n"));

    const { script, checksum } = generateNFTPolicy(server.name, policy);
    const last = await getLatestSnapshot(server.name);

    const changed = !last || last.checksum !== checksum;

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

    // Offer optional export
    const { exportChoice } = await inquirer.prompt([
      {
        type: "confirm",
        name: "exportChoice",
        message: "📦 Save this firewall script to a file?",
        default: false
      }
    ]);

    if (exportChoice) {
      const filename = `./wg-${server.name}-firewall-preview.nft`;
      fs.writeFileSync(filename, script);
      console.log(chalk.green(`\n✅ Saved preview to ${filename}\n`));
    }
  }
export default new Command("dry-run")
  .description("Preview firewall rules without applying them")
  .action(dryRunFirewallAction);
