import { Command } from "commander";
import inquirer from "inquirer";
import chalk from "chalk";
import { selectServer } from "../../utils/client/selectServer.js";
import { createPolicy, getPolicy } from "../../repository/policy/policy.js";
import { Server } from "../../models/Server.js";

export default new Command("create")
  .description("Create firewall policy for a server")
  .action(async () => {
    const server = await selectServer();
    if (!server) return;

    const existing = await getPolicy(server.name);
    if (existing) {
      console.log(chalk.red(`\n❌ Policy already exists. Use:\n   wgtool policy edit\n`));
      return;
    }

    // ✅ Get list of other VPN interfaces
    const otherServers = await Server.find({
      name: { $ne: server.name },
      status: { $ne: "deleted" }
    }).lean();

    const VPN_IFACE_CHOICES = otherServers.length
      ? otherServers.map(s => ({ name: `${s.name} (${s.ip})`, value: s.name }))
      : [];

    // ✅ Autogenerate subnet from server IP
    let subnet = server.ip.split(".").slice(0, 3).join(".") + ".0/24";

    const data = await inquirer.prompt([
      { type: "confirm", name: "nat", message: "Enable NAT?", default: true },
      { type: "input", name: "subnet", message: "VPN subnet:", default: subnet },

      { type: "list", name: "default", message: "Default policy:", choices: ["accept", "drop"], default: "accept" },

      { type: "confirm", name: "dnsLeakProtection", message: "Enable DNS leak protection?", default: false },
      { type: "input", name: "dnsAllow", message: "Allowed DNS servers (comma separated):", filter: v => v.split(",").map(x=>x.trim()).filter(Boolean) },

      { type: "confirm", name: "isolateClients", message: "Isolate clients from each other?", default: false },
    ]);

    // ✅ Allow outbound traffic → other VPNs
    let allowTo = [];
    if (VPN_IFACE_CHOICES.length) {
      const res = await inquirer.prompt([
        {
          type: "checkbox",
          name: "allowTo",
          message: "Allow outbound → these VPN networks:",
          choices: [
            ...VPN_IFACE_CHOICES,
            new inquirer.Separator(),
            { name: "None", value: "__none" },
            { name: "Enter manually", value: "__manual" }
          ],
          pageSize: 10
        }
      ]);

      if (res.allowTo.includes("__manual")) {
        const { manual } = await inquirer.prompt([
          { type: "input", name: "manual", message: "Enter VPN interfaces (comma separated):" }
        ]);
        allowTo = manual.split(",").map(x => x.trim()).filter(Boolean);
      } else if (!res.allowTo.includes("__none")) {
        allowTo = res.allowTo;
      }
    }

    // ✅ Allow inbound traffic ← other VPNs
    let allowFrom = [];
    if (VPN_IFACE_CHOICES.length) {
      const res = await inquirer.prompt([
        {
          type: "checkbox",
          name: "allowFrom",
          message: "Allow inbound ← from these VPN networks:",
          choices: [
            ...VPN_IFACE_CHOICES,
            new inquirer.Separator(),
            { name: "None", value: "__none" },
            { name: "Enter manually", value: "__manual" }
          ],
          pageSize: 10
        }
      ]);

      if (res.allowFrom.includes("__manual")) {
        const { manual } = await inquirer.prompt([
          { type: "input", name: "manual", message: "Enter VPN interfaces (comma separated):" }
        ]);
        allowFrom = manual.split(",").map(x => x.trim()).filter(Boolean);
      } else if (!res.allowFrom.includes("__none")) {
        allowFrom = res.allowFrom;
      }
    }

    // ✅ Continue collecting advanced security options
    const extras = await inquirer.prompt([
      { type: "confirm", name: "allowLANAccess", message: "Allow access to LAN network?", default: false },
      { type: "confirm", name: "antiDDoS", message: "Enable Anti-DDoS protections?", default: false },

      { type: "input", name: "allowedNetworks", message: "Allowed networks (comma separated):", filter: v => v.split(",").map(x => x.trim()).filter(Boolean) },
      { type: "input", name: "blockedNetworks", message: "Blocked networks (comma separated):", filter: v => v.split(",").map(x => x.trim()).filter(Boolean) },

      { type: "input", name: "deniedServices", message: "Denied services/ports (comma separated):", filter: v => v.split(",").map(x => x.trim()).filter(Boolean) }
    ]);

    const finalPolicy = {
      ...data,
      allowTo,
      allowFrom,
      ...extras
    };

    await createPolicy(server.name, finalPolicy);

    console.log(chalk.green(`\n✅ Policy created successfully for: ${server.name}\n`));
  });
