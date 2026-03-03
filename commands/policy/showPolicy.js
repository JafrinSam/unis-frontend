import { Command } from "commander";
import chalk from "chalk";
import boxen from "boxen";
import { selectServer } from "../../utils/client/selectServer.js";
import { getPolicy } from "../../repository/policy/policy.js";

function formatArray(arr) {
  return arr && arr.length ? arr.join(", ") : chalk.gray("none");
}

export default new Command("show")
  .description("Show firewall policy for a server")
  .action(async () => {
    const server = await selectServer();
    if (!server) return;

    const policy = await getPolicy(server.name);
    if (!policy) {
      console.log(chalk.red("\n❌ No policy found.\n"));
      return;
    }

    const output = `
${chalk.cyan.bold("Server:")} ${server.name}

${chalk.yellow.bold("Core Policy")}
  NAT: ${policy.nat ? chalk.green("enabled") : chalk.red("disabled")}
  Subnet: ${policy.subnet}
  Default Rule: ${policy.default === "drop" ? chalk.red("DROP") : chalk.green("ALLOW")}

${chalk.yellow.bold("DNS / Privacy")}
  DNS Leak Protection: ${policy.dnsLeakProtection ? chalk.green("on") : chalk.red("off")}
  Allowed DNS: ${formatArray(policy.dnsAllow)}

${chalk.yellow.bold("Client Isolation")}
  Isolate Clients: ${policy.isolateClients ? chalk.green("on") : chalk.red("off")}

${chalk.yellow.bold("Inter-VPN Routing")}
  Allow outbound →: ${formatArray(policy.allowTo)}
  Allow inbound ←: ${formatArray(policy.allowFrom)}

${chalk.yellow.bold("Advanced Security")}
  LAN Access Allowed: ${policy.allowLANAccess ? chalk.green("yes") : chalk.red("no")}
  Anti-DDoS Enabled: ${policy.antiDDoS ? chalk.green("yes") : chalk.red("no")}

${chalk.yellow.bold("Network Rules")}
  Allowed Networks: ${formatArray(policy.allowedNetworks)}
  Blocked Networks: ${formatArray(policy.blockedNetworks)}

${chalk.yellow.bold("Service Restrictions")}
  Denied Services: ${formatArray(policy.deniedServices)}
`;

    console.log(
      boxen(output, {
        padding: 1,
        borderColor: "cyan",
        borderStyle: "round"
      })
    );
  });
