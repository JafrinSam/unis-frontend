// firewall/syncAll.js
import { VPNPolicy } from "../models/VPNPolicy.js";
import { generateFirewallRulesForIface } from "./generateRulesForIface.js";
import { applyFirewallDiff } from "./applyDiff.js";

export async function syncAllFirewallPolicies() {
  const vpnPolicies = await VPNPolicy.find().lean();

  for (const { iface, policy } of vpnPolicies) {
    const ruleList = generateFirewallRulesForIface(iface, policy);
    await applyFirewallDiff(iface, ruleList);
  }
}
