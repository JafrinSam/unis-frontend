import { Command } from "commander";
import chalk from "chalk";
import boxen from "boxen";
import gradient from "gradient-string";

import { selectServer } from "../../utils/client/selectServer.js";
import { getPolicy } from "../../repository/policy/policy.js";
import { generateNFTPolicy } from "../../utils/firewall/nftables/generator.js";
import { parseGeneratedNFT } from "../../utils/firewall/nftables/parsePolicy.js";

export default new Command("parse")
  .description("Parse and validate nftables firewall script")
  .action(async () => {
    const server = await selectServer();
    if (!server) return;

    const policy = await getPolicy(server.name);
    if (!policy) {
      console.log(chalk.red("\n❌ No firewall policy found.\n"));
      return;
    }

    const { script } = generateNFTPolicy(server.name, policy);
    const parsed = parseGeneratedNFT(script);

    console.log(chalk.gray("\n──────────────────────────────────────────\n"));
    console.log(gradient("cyan", "white")(`🔍 Checking firewall syntax for: `) + chalk.bold(server.name));

    if (parsed.ok) {
      console.log(
        boxen(
          gradient("green", "cyan")("✅ SYNTAX PASSED — No issues found."),
          { padding: 1, borderColor: "green", borderStyle: "round" }
        )
      );

      console.log(chalk.cyan("\n Parsed Structure:\n"));
      console.log(JSON.stringify(parsed.tables, null, 2));
      console.log(chalk.gray("\n──────────────────────────────────────────\n"));
      return;
    }

    // ❌ FAILED OUTPUT
    console.log(
      boxen(
        gradient("red", "yellow")("❌ SYNTAX FAILED"),
        { padding: 1, borderColor: "red", borderStyle: "round" }
      )
    );

    console.log(chalk.red(`\n✦ Error: ${parsed.message}`));
    console.log(chalk.yellow(`→ Problematic Line:`));
    console.log(chalk.white(`   ${parsed.errorLine}\n`));

    console.log(chalk.gray("──────────────────────────────────────────\n"));
  });
