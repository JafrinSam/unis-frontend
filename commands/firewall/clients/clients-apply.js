import { Command } from "commander";
import chalk from "chalk";
import boxen from "boxen";
import inquirer from "inquirer";
import { execSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

import { selectServer } from "../../../utils/client/selectServer.js";
import { generateClientNftRules } from "../../../utils/firewall/nftables/client/generateClientRules.js";

export default new Command("clients-apply")
  .description("Apply ONLY per-client firewall rules (does not modify server policy)")
  .action(async () => {
    const server = await selectServer();
    if (!server) return;

    const iface = server.name;
    const table = `wg_${iface}`;
    const chain = `clients_${iface}`;

    console.log(chalk.cyan(`\n🔍 Generating firewall rules for clients on ${iface}...\n`));
    const rules = await generateClientNftRules(iface);

    if (!rules.trim()) {
      console.log(chalk.yellow("⚠ No client rules to apply."));
      return;
    }

    console.log(
      boxen(chalk.white(rules), {
        padding: 1,
        borderColor: "cyan",
        borderStyle: "round",
        title: `Client Firewall Rules for ${iface}`,
        titleAlignment: "center"
      })
    );

    const { confirm } = await inquirer.prompt([
      { type: "confirm", name: "confirm", message: chalk.yellow("Apply these rules?"), default: true }
    ]);
    if (!confirm) return console.log(chalk.red("\n❌ Cancelled.\n"));

    // 1) Ensure table/chain exist (create if missing)
    try {
      execSync(`sudo nft list table inet ${table}`, { stdio: "ignore" });
    } catch {
      console.log(chalk.gray(`(ℹ) Creating table ${table} ...`));
      execSync(`sudo nft add table inet ${table}`);
    }

    try {
      execSync(`sudo nft list chain inet ${table} ${chain}`, { stdio: "ignore" });
    } catch {
      console.log(chalk.gray(`(ℹ) Creating chain ${chain} ...`));
      // Chain must have a policy or be a simple chain — we use a simple (no-hook) chain used by server's main chain via jump
      execSync(`sudo nft add chain inet ${table} ${chain} { type filter hook none priority 0; }`);
    }

    // 2) Flush old client rules (safe)
    try {
      execSync(`sudo nft flush chain inet ${table} ${chain}`, { stdio: "ignore" });
    } catch {
      console.log(chalk.gray("(ℹ) No existing client rules to flush."));
    }

    // 3) Write rules-only file and apply
    const tmpFile = path.join(os.tmpdir(), `wgtool-client-${iface}.nft`);
    fs.writeFileSync(tmpFile, rules, { mode: 0o644 });

    try {
      execSync(`sudo nft -f ${tmpFile}`, { stdio: "inherit" });
      console.log(chalk.green(`\n✅ Client firewall rules applied for ${iface}\n`));
    } finally {
      try { fs.unlinkSync(tmpFile); } catch {}
    }
  });
