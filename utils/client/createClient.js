import { execSync } from "child_process";
import { VPNClient } from "../../models/VPNClient.js";
import { Server } from "../../models/Server.js";
import { generateClientConfig } from "./generateClientConfig.js";
import fs from "fs";
import chalk from "chalk";
import boxen from "boxen";

export async function createClient(iface, clientName, ip, selectedRoles) {
  const server = await Server.findOne({ name: iface }).lean();
  if (!server) throw new Error(`Server ${iface} not found`);

  // Generate keys & config
  const result = generateClientConfig(server, clientName, ip);

  // Save Client in DB
  await VPNClient.create({
    name: clientName,
    iface,
    ip,
    privateKey: result.privateKey,
    publicKey: result.publicKey,
    allowedIPs: "0.0.0.0/0",
    roles: selectedRoles
  });

  // Save peer to server config file
  const configPath = `${process.env.CONFIG_PATH}/${iface}.conf`;
  fs.appendFileSync(configPath, "\n\n" + result.serverPeerBlock + "\n");

  console.log(chalk.yellow(`🔄 Applying peer to running WireGuard instance...`));

  try {
    execSync(`wg set ${iface} peer ${result.publicKey} allowed-ips ${ip}/32`, {
      stdio: "ignore"
    });

    console.log(chalk.green(`✅ Applied live (no restart required)`));
  } catch (_) {
    console.log(chalk.red(`⚠️ WireGuard not active → peer only added to config.`));
    console.log(chalk.yellow(`   To reload: sudo wg-quick down ${iface} && sudo wg-quick up ${iface}\n`));
  }

  console.log(chalk.green(`✅ Client ${clientName} added successfully.\n`));

  // ✅ Pretty print client config in a box
  console.log(
    boxen(result.clientConfig, {
      padding: 1,
      margin: 1,
      borderStyle: "round",
      borderColor: "cyan",
      title: `WireGuard Client: ${clientName}`,
      titleAlignment: "center"
    })
  );

  return result.clientConfig;
}
