import { VPNClient } from "../../../../models/VPNClient.js";
import { VPNRole } from "../../../../models/VPNRole.js";
import { SERVICE_PRESETS } from "../../../../constants/services.js";

/* build service -> ports */
function buildServiceMap() {
  const map = {};
  for (const svc of SERVICE_PRESETS) {
    const key = svc.value.toLowerCase();
    if (key === "dns") {
      map[key] = [
        { proto: "udp", port: 53 },
        { proto: "tcp", port: 53 }
      ];
      continue;
    }
    const portMatch = svc.name.match(/\((\d+)\)/);
    if (portMatch) map[key] = [{ proto: "tcp", port: Number(portMatch[1]) }];
  }
  return map;
}

function expand(entry, roleMap, serviceMap) {
  if (!isNaN(Number(entry))) return [{ proto: "tcp", port: Number(entry) }];
  if (serviceMap[entry]) return serviceMap[entry];
  if (roleMap[entry]) return roleMap[entry].flatMap(e => expand(e, roleMap, serviceMap));
  return [];
}

/**
 * Generate ONLY the 'add rule' lines (no table/chain defs)
 */
export async function generateClientNftRules(iface) {
  const clients = await VPNClient.find({ iface }).lean();
  const roles = await VPNRole.find({ iface }).lean();

  const roleMap = Object.fromEntries((roles || []).map(r => [r.name, r.rules || []]));
  const serviceMap = buildServiceMap();

  const lines = [];

  for (const client of clients || []) {
    const perms = client.roles || [];
    for (const perm of perms) {
      const expanded = expand(perm, roleMap, serviceMap);
      for (const { proto, port } of expanded) {
        const tag = `wgtool_${iface}_client_${client.name}_${port}`;
        lines.push(
          `add rule inet wg_${iface} clients_${iface} ip saddr ${client.ip} ${proto} dport ${port} accept comment "${tag}"`
        );
      }
    }
  }

  return lines.join("\n") + (lines.length ? "\n" : "");
}
