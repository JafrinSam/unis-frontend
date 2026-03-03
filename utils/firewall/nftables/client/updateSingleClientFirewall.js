// utils/firewall/nftables/updateSingleClientFirewall.js
import { execSync } from "child_process";
import chalk from "chalk";
import { generateSingleClientRules } from "./generateSingleClientRules.js";

export async function updateSingleClientFirewall(iface, clientIP) {
  const table = `wg_${iface}`;
  const chain = `clients_${iface}`;

  console.log(chalk.blue(`\n🔧 Updating firewall rules for client ${clientIP} on ${iface}...\n`));

  // 1. Generate new rules
  const rules = await generateSingleClientRules(iface, clientIP);

  // 2. Remove old rules for only THIS client
  execSync(`sudo nft delete element inet ${table} ${chain} { ip saddr ${clientIP} } 2>/dev/null || true`);

  // 3. Append new rules
  if (rules.length) {
    const ruleScript = `
table inet ${table} {
  chain ${chain} {
    ${rules.join("\n    ")}
  }
}
`;
    execSync(`echo "${ruleScript}" | sudo nft -f -`);
  }

  console.log(chalk.green(`✅ Updated firewall rules for ${clientIP}.\n`));
}
