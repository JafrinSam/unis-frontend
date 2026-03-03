import { execSync } from "child_process";
import chalk from "chalk";

/**
 * Generate WireGuard client key pair
 */
function generateKeyPair() {
  const privateKey = execSync("wg genkey").toString().trim();
  const publicKey = execSync(`echo "${privateKey}" | wg pubkey`).toString().trim();
  return { privateKey, publicKey };
}

/**
 * Generate Client + Server Config Entries
 * @param {Object} server - server record from DB
 * @param {String} clientName
 * @param {String} ip - client IP address
 */
export function generateClientConfig(server, clientName, ip) {
  const { privateKey, publicKey } = generateKeyPair();

  // ✨ CLIENT CONFIG
  const clientConfig = `
[Interface]
PrivateKey = ${privateKey}
Address = ${ip}/32
DNS = ${server.dns || "1.1.1.1"}

[Peer]
PublicKey = ${server.publicKey}
Endpoint = ${server.ip}:${server.listenPort}
AllowedIPs = 0.0.0.0/0
PersistentKeepalive = 25
`.trim();

  // ✨ SERVER PEER BLOCK
  const serverPeerBlock = `
# ${clientName}
[Peer]
PublicKey = ${publicKey}
AllowedIPs = ${ip}/32
`.trim();

  return {
    clientConfig,
    serverPeerBlock,
    privateKey,
    publicKey
  };
}
