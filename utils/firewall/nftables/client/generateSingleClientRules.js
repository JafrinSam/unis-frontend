// utils/firewall/nftables/generateSingleClientRules.js
import { VPNClient } from "../../../../models/VPNClient.js";
import { VPNRole } from "../../../../models/VPNRole.js";
import { SERVICE_PRESETS } from "../../../../constants/services.js";
import chalk from "chalk";

// Convert SERVICE_PRESETS → lookup map:
//   { ssh: [{proto:"tcp",port:22}], dns:[{proto:"udp",port:53},{proto:"tcp",port:53}] }
function buildServiceMap() {
  const map = {};
  for (const svc of SERVICE_PRESETS) {
    const name = svc.value; // "ssh"
    const port = Number(svc.value.match(/\d+/)) || null;

    // For services known to require multiple ports (DNS)
    if (name === "dns") {
      map[name] = [
        { proto: "udp", port: 53 },
        { proto: "tcp", port: 53 }
      ];
    } else if (!isNaN(port)) {
      // general case: numeric single-port service
      map[name] = [{ proto: "tcp", port }];
    }
  }
  return map;
}

/**
 * Recursive resolver for roles + services + raw ports
 */
function expandRule(entry, roleMap, serviceMap) {
  // numeric → raw port rule
  if (!isNaN(Number(entry))) {
    return [{ proto: "tcp", port: Number(entry) }];
  }

  // role name → expand recursively
  if (roleMap[entry]) {
    return roleMap[entry].flatMap(e => expandRule(e, roleMap, serviceMap));
  }

  // known service preset → expand to ports
  if (serviceMap[entry]) {
    return serviceMap[entry];
  }

  return []; // ignore unknown entries
}

export async function generateSingleClientRules(iface, clientIP) {
  const client = await VPNClient.findOne({ iface, ip: clientIP }).lean();
  if (!client) {
    console.log(chalk.red(`❌ Client ${clientIP} not found on ${iface}`));
    return [];
  }

  const roles = client.roles || [];

  // Load server role definitions
  const roleDocs = await VPNRole.find({ iface }).lean();
  const roleMap = Object.fromEntries(roleDocs.map(r => [r.name, r.rules]));

  // Load service map
  const serviceMap = buildServiceMap();

  const rules = [];

  // Expand each permission
  for (const entry of roles) {
    const perms = expandRule(entry, roleMap, serviceMap);
    for (const p of perms) {
      rules.push(
        `iifname "${iface}" ip saddr ${clientIP} ${p.proto} dport ${p.port} accept comment "wgtool:${iface}:client:${clientIP}:${p.port}"`
      );
    }
  }

  return rules;
}
