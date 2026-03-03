// utils/firewall/nftables/updateClientFirewall.js
import chalk from "chalk";
import { execSync } from "child_process";
import { generateClientNftRules } from "./generateClientRules.js";

/**
 * Rebuild only the per-client firewall chain for a server
 * @param {string} iface - wg interface name (wg0, wg1, etc.)
 */
export async function updateClientFirewall(iface) {
  const table = `wg_${iface}`;
  const chain = `clients_${iface}`;

  console.log(chalk.blue(`\n🔧 Updating client firewall rules for ${iface}...`));

  try {
    // Generate fresh rule-set for clients
    const rules = await generateClientNftRules(iface);

    // Flush old rules inside client chain only (safe, isolated)
    execSync(`sudo nft flush chain inet ${table} ${chain}`, { stdio: "ignore" });

    // Apply new rules
    execSync(`echo "${rules}" | sudo nft -f -`);

    console.log(chalk.green(`✅ Client firewall updated successfully.\n`));
    return true;
  } catch (err) {
    console.log(chalk.red(`❌ Failed to update client firewall: ${err.message}`));
    return false;
  }
}
