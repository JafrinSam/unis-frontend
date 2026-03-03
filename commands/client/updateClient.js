import { Command } from "commander";
import inquirer from "inquirer";
import chalk from "chalk";
import { selectServer } from "../../utils/client/selectServer.js";
import { VPNClient } from "../../models/VPNClient.js";
import { updateClient as updateClientInDB } from "../../utils/client/updateClient.js"; // rename import

export async function updateClientAction(passedServer = null, passedClient = null) {

  // ✅ If no server passed (called directly), ask user
  const server = passedServer || await selectServer();
  if (!server) return;

  // ✅ If no client passed (called directly), ask user
  let client = passedClient;
  if (!client) {
    const clients = await VPNClient.find({ iface: server.name }).lean();
    if (!clients.length) return console.log(chalk.red("\nNo clients found.\n"));

    ({ client } = await inquirer.prompt([
      {
        type: "list",
        name: "client",
        message: "Select client to update:",
        choices: clients.map(c => ({ name: `${c.name} (${c.ip})`, value: c }))
      }
    ]));
  }

  const { field } = await inquirer.prompt([
    {
      type: "list",
      name: "field",
      message: `What do you want to update for ${client.name}?`,
      choices: [
        { name: "Name", value: "name" },
        { name: "IP Address", value: "ip" },
        { name: "DNS Server", value: "dns" },
        { name: "Allowed IPs", value: "allowedIPs" },
        { name: "Cancel", value: "exit" }
      ]
    }
  ]);

  if (field === "exit") return console.log(chalk.yellow("\n🚪 Cancelled.\n"));

  const { newValue } = await inquirer.prompt([
    { type: "input", name: "newValue", message: `Enter new ${field}:` }
  ]);

  await updateClientInDB(client._id, { [field]: newValue });

  console.log(chalk.green(`\n✅ Updated successfully.\n`));
}

export default new Command("update-client")
  .description("Update an existing VPN user")
  .action(() => updateClientAction()); // ✅ no await, no parentheses
