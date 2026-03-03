import { Server } from "../../../models/Server.js";
import { VPNClient } from "../../../models/VPNClient.js";

export async function buildClientConfig(clientId) {
  const client = await VPNClient.findById(clientId).lean();
  if (!client) throw new Error("Client not found");

  const server = await Server.findOne({ name: client.iface }).lean();
  if (!server) throw new Error("Server not found for client");

  const dnsLine = client.dns ? `DNS = ${client.dns}` : "";

  return `
[Interface]
PrivateKey = ${client.privateKey}
Address = ${client.ip}/32
${dnsLine}

[Peer]
PublicKey = ${server.publicKey}
Endpoint = ${server.ip}:${server.listenPort}
AllowedIPs = ${client.allowedIPs}
PersistentKeepalive = 25
`.trim() + "\n";
}
