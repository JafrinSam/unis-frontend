// firewall/removeAll.js
import { fwChainName, natChainName } from "./chainNames.js";

export function generateAllRemoveCommands(policies = {}) {
  const result = [];
  result.push("#!/usr/bin/env bash");
  result.push("set -e");
  result.push("");

  for (const iface of Object.keys(policies)) {
    const chain = fwChainName(iface);
    const nat = natChainName(iface);

    result.push(`iptables -D FORWARD -j ${chain} 2>/dev/null || true`);
    result.push(`iptables -F ${chain} 2>/dev/null || true`);
    result.push(`iptables -X ${chain} 2>/dev/null || true`);

    result.push(`iptables -t nat -D POSTROUTING -j ${nat} 2>/dev/null || true`);
    result.push(`iptables -t nat -F ${nat} 2>/dev/null || true`);
    result.push(`iptables -t nat -X ${nat} 2>/dev/null || true`);
    result.push("");
  }

  return result;
}
