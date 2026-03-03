import fs from "fs";
import path from "path";
import chalk from "chalk";
import { VPNClient } from "../../models/VPNClient.js";
import { Server } from "../../models/Server.js";

/**
 * Safely updates a VPN client in DB AND regenerates config block
 */
export async function updateClient(clientId, updates = {}) {
  const client = await VPNClient.findById(clientId);
  if (!client) throw new Error("Client not found");

  // Find server for config path
  const server = await Server.findOne({ name: client.iface }).lean();
  if (!server) throw new Error(`Server ${client.iface} not found`);

  const configPath = path.join(process.env.CONFIG_PATH, `${client.iface}.conf`);

  if (!fs.existsSync(configPath)) {
    console.log(chalk.red(`⚠ Server config missing: ${configPath}`));
    return;
  }

  console.log(chalk.yellow(`\n✏ Updating client ${client.name}...\n`));

  // Apply DB updates
  Object.assign(client, updates);
  await client.save();

  // Update WireGuard config block inside server config
  let config = fs.readFileSync(configPath, "utf8");

  const oldBlock = new RegExp(
    `# ${client._id}[\\s\\S]*?AllowedIPs = .*`,
    "g"
  );

  const newBlock = [
    `# ${client._id}  (${client.name})`,
    `[Peer]`,
    `PublicKey = ${client.publicKey}`,
    `AllowedIPs = ${client.ip}/32`,
    client.dns ? `DNS = ${client.dns}` : ""
  ].filter(Boolean).join("\n");

  config = config.replace(oldBlock, newBlock);
  fs.writeFileSync(configPath, config.trim() + "\n");

  console.log(chalk.green(`✅ Client updated successfully.`));
  console.log(chalk.blue(`💾 Updated config written to: ${configPath}`));
}
