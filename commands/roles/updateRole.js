import { Command } from "commander";
import inquirer from "inquirer";
import { selectServer } from "../../utils/client/selectServer.js";
import { listRoles, updateRole } from "../../repository/roles/roles.js";
import { SERVICE_PRESETS } from "../../constants/services.js";

export default new Command("update")
  .description("Modify an existing role")
  .action(async () => {
    const server = await selectServer();
    if (!server) return;

    const roles = await listRoles(server.name);
    if (!roles.length) return console.log("No roles found.");

    const { role } = await inquirer.prompt([
      {
        type: "list",
        name: "role",
        message: "Select role:",
        choices: roles.map(r => ({ name: r.name, value: r }))
      }
    ]);

    const { rules } = await inquirer.prompt([
      {
        type: "checkbox",
        name: "rules",
        message: `Modify rules for ${role.name}:`,
        default: role.rules,
        choices: [...SERVICE_PRESETS, { name: "Custom Port", value: "__custom" }]
      }
    ]);

    let finalRules = [...rules];

    if (rules.includes("__custom")) {
      const { port } = await inquirer.prompt([
        { type: "input", name: "port", message: "Enter custom port:" }
      ]);
      finalRules = finalRules.filter(r => r !== "__custom");
      finalRules.push(port);
    }

    await updateRole(role._id, finalRules);
    console.log(`✅ Role '${role.name}' updated`);
  });
