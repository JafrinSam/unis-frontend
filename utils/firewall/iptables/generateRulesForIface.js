// firewall/generateRulesForIface.js
import { fwChainName, natChainName, commentFlag } from "./chainNames.js";
import { expandServiceOrRole } from "./expandRule.js";

const DEFAULT_OUT_IF = "eth0";

export function generateFirewallRulesForIface(iface, policy = {}, opts = {}) {
  const outIf = opts.outIf || DEFAULT_OUT_IF;
  const chain = fwChainName(iface);
  const natChain = natChainName(iface);
  const subnet = policy.subnet || "10.8.0.0/24";

  const rules = [];

  rules.push(`# --- rules for ${iface} (chain ${chain}) ---`);

  if (policy.nat) {
    rules.push(`# NAT for ${iface}`);
    rules.push(`iptables -t nat -N ${natChain} 2>/dev/null || true`);
    rules.push(`iptables -t nat -C POSTROUTING -j ${natChain} 2>/dev/null || iptables -t nat -A POSTROUTING -j ${natChain}`);
    rules.push(`iptables -t nat -C ${natChain} -s ${subnet} -o ${outIf} -j MASQUERADE 2>/dev/null || iptables -t nat -A ${natChain} -s ${subnet} -o ${outIf} -j MASQUERADE ${commentFlag(iface, "nat")}`);
    rules.push("");
  }

  rules.push(`iptables -nL ${chain} 2>/dev/null || iptables -N ${chain}`);
  rules.push(`iptables -C FORWARD -j ${chain} 2>/dev/null || iptables -I FORWARD -j ${chain}`);
  rules.push("");

  if (policy.dnsLeakProtection) {
    rules.push(`# DNS leak protection`);
    const dnsList = policy.dnsAllow || [];
    if (dnsList.length > 0) {
      dnsList.forEach(dnsIp => {
        rules.push(`iptables -A ${chain} -i ${iface} -p udp -d ${dnsIp} --dport 53 -j ACCEPT ${commentFlag(iface)}`);
        rules.push(`iptables -A ${chain} -i ${iface} -p tcp -d ${dnsIp} --dport 53 -j ACCEPT ${commentFlag(iface)}`);
      });
      rules.push(`iptables -A ${chain} -i ${iface} -p udp --dport 53 -j DROP ${commentFlag(iface)}`);
      rules.push(`iptables -A ${chain} -i ${iface} -p tcp --dport 53 -j DROP ${commentFlag(iface)}`);
    } else {
      rules.push(`iptables -A ${chain} -i ${iface} ! -d ${subnet} -p udp --dport 53 -j DROP ${commentFlag(iface)}`);
      rules.push(`iptables -A ${chain} -i ${iface} ! -d ${subnet} -p tcp --dport 53 -j DROP ${commentFlag(iface)}`);
    }
    rules.push("");
  }

  if (policy.isolateClients) {
    rules.push(`# Client isolation`);
    rules.push(`iptables -A ${chain} -i ${iface} -o ${iface} -j DROP ${commentFlag(iface)}`);
    rules.push("");
  }

  if (policy.clientRules) {
    Object.entries(policy.clientRules).forEach(([clientIP, perms]) => {
      perms.forEach(entry => {
        const ports = expandServiceOrRole(entry, policy);
        ports.forEach(({ proto, port }) => {
          if (proto === "icmp") {
            rules.push(`iptables -A ${chain} -i ${iface} -s ${clientIP} -p icmp -j ACCEPT ${commentFlag(iface)}`);
          } else {
            rules.push(`iptables -A ${chain} -i ${iface} -s ${clientIP} -p ${proto} --dport ${port} -j ACCEPT ${commentFlag(iface)}`);
          }
        });
      });
    });
    rules.push("");
  }

  if (policy.allowTo) {
    policy.allowTo.forEach(other => {
      rules.push(`iptables -A ${chain} -i ${iface} -o ${other} -j ACCEPT ${commentFlag(iface)}`);
    });
    rules.push("");
  }

  rules.push(`iptables -A ${chain} -m state --state ESTABLISHED,RELATED -j ACCEPT ${commentFlag(iface)}`);

  if (policy.default === "drop") {
    rules.push(`iptables -A ${chain} -j DROP ${commentFlag(iface)}`);
  } else {
    rules.push(`iptables -A ${chain} -j ACCEPT ${commentFlag(iface)}`);
  }

  rules.push("");

  return rules;
}
