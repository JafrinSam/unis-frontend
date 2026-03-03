// firewall/servicePortMap.js

export const SERVICE_PORT_MAP = {
  ssh: [{ proto: "tcp", port: 22 }],
  http: [{ proto: "tcp", port: 80 }],
  https: [{ proto: "tcp", port: 443 }],
  dns: [{ proto: "udp", port: 53 }, { proto: "tcp", port: 53 }],
  git: [{ proto: "tcp", port: 9418 }, { proto: "tcp", port: 22 }],
  rdp: [{ proto: "tcp", port: 3389 }],
  mysql: [{ proto: "tcp", port: 3306 }],
  postgres: [{ proto: "tcp", port: 5432 }],
  icmp: [{ proto: "icmp", port: null }],
};
