import fs from "fs";
import path from "path";
import chalk from "chalk";
import { execSync } from "child_process";
import { Server } from "../../models/Server.js";
import { VPNClient } from "../../models/VPNClient.js";

export async function deleteClient(client) {
  const { iface, publicKey, _id } = client;

  const server = await Server.findOne({ name: iface }).lean();
  if (!server) throw new Error(`Server ${iface} not found.`);

  const confPath = path.join(process.env.CONFIG_PATH, `${iface}.conf`);

  if (fs.existsSync(confPath)) {
    const config = fs.readFileSync(confPath, "utf8");
    const updated = config.replace(
      new RegExp(`# .*?[\\s\\S]*?PublicKey = ${publicKey}[\\s\\S]*?AllowedIPs = .*?\\n?`, "g"),
      ""
    );
    fs.writeFileSync(confPath, updated.trim() + "\n");
  }

  // ✅ Remove live connection
  try {
    execSync(`wg set ${iface} peer ${publicKey} remove`, { stdio: "ignore" });
    console.log(chalk.green(`🔒 Client removed from active VPN session.`));
  } catch (err) {
    console.log(chalk.yellow(`⚠ WireGuard interface not running — skipping live removal.`));
  }

  await VPNClient.deleteOne({ _id });
  console.log(chalk.red(`🗑 Client deleted successfully.`));
}
