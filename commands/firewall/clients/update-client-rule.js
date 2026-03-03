import { Command } from "commander";
import inquirer from "inquirer";
import { selectServer } from "../../../utils/client/selectServer.js";
import { VPNClient } from "../../../models/VPNClient.js";
import { updateSingleClientFirewall } from "../../../utils/firewall/nftables/client/updateSingleClientFirewall.js";

export default new Command("update-client-rule")
  .description("Update firewall rules for a single VPN client")
  .action(async () => {
    const server = await selectServer();
    if (!server) return;

    
    const clients = await VPNClient.find({ iface: server.name }).lean();
    if (!clients.length) return console.log("No clients found.");

    const { client } = await inquirer.prompt([
      {
        type: "list",
        name: "client",
        message: "Select Client:",
        choices: clients.map(c => ({
          name: `${c.name} (${c.ip}) [${c.roles.join(", ") || "no roles"}]`,
          value: c
        }))
      }
    ]);

    await updateSingleClientFirewall(server.name, client.ip);
  });
