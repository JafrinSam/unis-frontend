// firewall/applyAll.js
import { generateFirewallRulesForIface } from "./generateRulesForIface.js";

export function generateAllApplyCommands(policies = {}, opts = {}) {
  const result = [];
  result.push("#!/usr/bin/env bash");
  result.push("set -e");
  result.push("");

  for (const [iface, policy] of Object.entries(policies)) {
    result.push(...generateFirewallRulesForIface(iface, policy, opts));
  }

  return result;
}
