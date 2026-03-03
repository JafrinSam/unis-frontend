// commands/firewall/diff.js
import { Command } from "commander";
import chalk from "chalk";
import { diffLines } from "diff";

import boxen from "boxen";
import { selectServer } from "../../utils/client/selectServer.js";
import { getPolicy } from "../../repository/policy/policy.js";
import { generateNFTPolicy } from "../../utils/firewall/nftables/generator.js";
import { getLatestSnapshot } from "../../repository/firewall/snapshot.js";

export async function diffFirewallAction () {
  const server = await selectServer();
    if (!server) return;

  const policy = await getPolicy(server.name);
    const { script } = generateNFTPolicy(server.name, policy);

    const last = await getLatestSnapshot(server.name);

    if (!last) {
      console.log(chalk.red("\n❌ No firewall snapshot found.\n"));
      return;
    }

    const result = diffLines(last.script, script);

    console.log(boxen("🔥 FIREWALL DRIFT", { padding: 1, borderColor: "red" }));

    result.forEach(part => {
      const color = part.added ? "green" : part.removed ? "red" : "gray";
      process.stdout.write(chalk[color](part.value));
    });

    console.log();
}

export default new Command("diff")
  .description("Show firewall drift (DB vs applied)")
  .action(diffFirewallAction);
