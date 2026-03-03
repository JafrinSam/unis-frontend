import { Command } from "commander";
import inquirer from "inquirer";
import { selectServer } from "../../utils/client/selectServer.js";
import { VPNClient } from "../../models/VPNClient.js";
import { showClientQRFromDB } from "../../utils/client/qr/showQR.js";
import { revokeClient } from "./revokeClient.js";
import { deleteClient } from "./deleteClient.js";
import { addClientAction } from "./add-client.js";
import fs from "fs";
import path from "path";
import chalk from "chalk";
import {updateClientAction} from "./updateClient.js";

export default new Command("manage-clients")
  .description("Manage VPN clients")
  .action(async () => {

    const server = await selectServer();
    if (!server) return;

    const clients = await VPNClient.find({ iface: server.name }).lean();
    if (!clients.length) return console.log(chalk.red("\nNo clients found.\n"));

    const { client } = await inquirer.prompt([
      {
        type: "list",
        name: "client",
        message: "Select client:",
        choices: clients.map(c => ({ name: `${c.name} (${c.ip})`, value: c }))
      }
    ]);

    const { action } = await inquirer.prompt([
      {
        type: "list",
        name: "action",
        message: `Manage ${client.name}:`,
        choices: [
          { name: "Show QR Code", value: "qr" },
          { nane: "Add client", value: "add"},
          { name: "Revoke (Disable Access)", value: "revoke" },
          { name: "Delete (Remove Fully)", value: "delete" },
          { name: "Update (client details)", value: "update"},
          { name: "Exit", value: "exit" }
        ]
      }
    ]);

    if (action === "qr") {
      // ✅ Step 2: Get Clients for Selected Server Only
    const clients = await VPNClient.find({ iface: server.name }).lean();

    if (!clients.length) {
      console.log(chalk.red(`\n❌ No clients found for server '${server.name}'.\n`));
      return;
    }

    // ✅ Step 3: Let user pick a client
    const { clientId } = await inquirer.prompt([
      {
        type: "list",
        name: "clientId",
        message: `Select a client for ${server.name}:`,
        choices: clients.map(c => ({
          name: `${c.name}  (${c.ip})`,
          value: c._id.toString()
        }))
      }
    ]);

    // ✅ Step 4: Show QR
    await showClientQRFromDB(clientId);
    }

    if (action === "add") return await addClientAction(server); // ✅ pass server

    if (action === "revoke") return revokeClient(client._id);

    if (action === "delete") return deleteClient(client);

    
    if (action === "update") return await updateClientAction(server, client);     

    console.log(chalk.green("\n✅ Done.\n"));
  });
