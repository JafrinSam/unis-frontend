import { Command } from "commander";
import inquirer from "inquirer";
import chalk from "chalk";
import fs from "fs";
import path from "path";

import { selectServer } from "../../utils/client/selectServer.js";
import { createClient } from "../../utils/client/createClient.js";
import { listRoles } from "../../repository/roles/roles.js";
import { VPNClient } from "../../models/VPNClient.js";
import { SERVICE_PRESETS } from "../../constants/services.js";

export async function addClientAction(passedServer = null) {
  const server = passedServer || await selectServer();
  if (!server) return;

  // ✅ Load roles for server
  const roles = await listRoles(server.name);
  const ROLE_CHOICES = roles.map(r => ({
    name: `Role: ${r.name}  → [ ${r.rules.join(", ")} ]`,
    value: r.name
  }));

  // ✅ Prompt name + IP
  let { name, ip } = await inquirer.prompt([
    { type: "input", name: "name", message: "Client Name:" },
    { type: "input", name: "ip", message: "Client IP (ex: 10.8.0.5):" }
  ]);

  // ✅ Prevent IP duplicates
  const existing = await VPNClient.findOne({ iface: server.name, ip });
  if (existing) {
    console.log(chalk.red(`\n❌ IP ${ip} already in use by ${existing.name}`));

    const { auto } = await inquirer.prompt([
      { type: "confirm", name: "auto", message: "Assign next free IP automatically?", default: true }
    ]);

    if (!auto) return;

    const used = (await VPNClient.find({ iface: server.name })).map(c => c.ip);
    const base = ip.split(".").slice(0, 3).join(".");
    for (let i = 2; i <= 254; i++) {
      const next = `${base}.${i}`;
      if (!used.includes(next)) {
        ip = next;
        console.log(chalk.green(`✅ Assigned: ${ip}`));
        break;
      }
    }
  }

  // ✅ Merge service presets + roles
  const CHOICES = [
    new inquirer.Separator("── Services ──"),
    ...SERVICE_PRESETS,
    ...(ROLE_CHOICES.length ? [
      new inquirer.Separator("── Roles ──"),
      ...ROLE_CHOICES
    ] : [])
  ];

  const { perms } = await inquirer.prompt([
    {
      type: "checkbox",
      name: "perms",
      message: "Assign access (services / roles):",
      choices: CHOICES,
      pageSize: 14
    }
  ]);

  // ✅ Create client + config text
  const configText = await createClient(server.name, name, ip, perms);

  console.log(chalk.green(`\n✅ Client '${name}' added to ${server.name}\n`));

  // ✅ Ask user whether to save config file to share
  const { saveFile } = await inquirer.prompt([
    {
      type: "confirm",
      name: "saveFile",
      message: "Do you want to save this config as a .conf file to share?",
      default: true
    }
  ]);

  if (saveFile) {
    const dir = path.join("client-configs", server.name);
    fs.mkdirSync(dir, { recursive: true });

    const filePath = path.join(dir, `${name}.conf`);
    fs.writeFileSync(filePath, configText);

    console.log(chalk.cyan(`📁 Saved to: ${filePath}\n`));
  }

  if (perms.length) {
    console.log(chalk.blue(`🔐 Permissions Assigned: [ ${perms.join(", ")} ]\n`));
  }
}

export default new Command("add-client")
  .description("Create a VPN client and assign roles/services")
  .action(() => addClientAction());
