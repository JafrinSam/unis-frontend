// firewall/iptable/chainNames.js

export const fwChainName = iface => `WG-FW-${iface}`;
export const natChainName = iface => `WG-NAT-${iface}`;

export const commentFlag = (iface, note = "") =>
  `-m comment --comment "wgtool:${iface}${note ? ` ${note}` : ""}"`;
