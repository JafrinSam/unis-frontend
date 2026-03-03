// utils/client/allocateIP.js
import { VPNClient } from "../../models/VPNClient.js";

/**
 * Auto-assign the next free IP in VPN subnet
 * Example wg0 subnet: 10.8.0.x
 */
export async function allocateNextIP(iface, subnet = "10.8.0") {
  const clients = await VPNClient.find({ iface }).lean();
  const used = clients.map(c => c.ip.split(".").pop()).map(n => Number(n));

  for (let i = 2; i < 255; i++) { // .1 reserved for server
    if (!used.includes(i)) return `${subnet}.${i}`;
  }

  throw new Error("❌ No available IPs left in subnet");
}
