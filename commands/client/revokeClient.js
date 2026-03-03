import { VPNClient } from "../../models/VPNClient.js";
import chalk from "chalk";

/**
 * Soft-disable a client (keeps record)
 */
export async function revokeClient(clientId) {
  await VPNClient.updateOne({ _id: clientId }, { status: "revoked" });
  console.log(chalk.yellow(`🚫 Client revoked successfully.`));
}
