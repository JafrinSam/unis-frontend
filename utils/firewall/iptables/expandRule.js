// firewall/expandRule.js
import { SERVICE_PORT_MAP } from "../servicePortMap.js";

export function expandServiceOrRole(entry, policy) {
  if (!isNaN(Number(entry))) {
    return [{ proto: "tcp", port: Number(entry) }];
  }

  if (SERVICE_PORT_MAP[entry]) {
    return SERVICE_PORT_MAP[entry];
  }

  if (policy?.roles && policy.roles[entry]) {
    return policy.roles[entry].flatMap(e => expandServiceOrRole(e, policy));
  }

  return [];
}
