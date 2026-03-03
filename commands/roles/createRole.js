import { Command } from "commander";
import inquirer from "inquirer";
import { selectServer } from "../../utils/client/selectServer.js";
import { createRole, listRoles } from "../../repository/roles/roles.js";
import { SERVICE_PRESETS } from "../../constants/services.js";

export default new Command("create")
  .description("Create a new role")
  .action(async () => {

    // ✅ Select server interactively
    const server = await selectServer();
    if (!server) return;

    // ✅ Get roles from DB for this server
    const existingRoles = await listRoles(server.name); // returns [{name, rules}, ...]
    
    // ✅ Convert them into selectable items
    const ROLE_CHOICES = existingRoles.map(r => ({
      name: `Role: ${r.name}  → [ ${r.rules.join(", ")} ]`,
      value: r.name
    }));

    // ✅ Merge service + roles into one single clean list
    const ALL_CHOICES = [
      new inquirer.Separator("── Services ──"),
      ...SERVICE_PRESETS,
      ...(ROLE_CHOICES.length ? [
        new inquirer.Separator("── Existing Roles ──"),
        ...ROLE_CHOICES
      ] : []),
      new inquirer.Separator("── Custom ──"),
      { name: "Enter Custom Port", value: "__custom" }
    ];

    // ✅ Ask for role name
    const { name } = await inquirer.prompt([
      { type: "input", name: "name", message: "Role Name:" }
    ]);

    // ✅ Select permissions for the new role
    const { rules } = await inquirer.prompt([
      {
        type: "checkbox",
        name: "rules",
        message: `Select permissions for role '${name}':`,
        choices: ALL_CHOICES,
        pageSize: 15
      }
    ]);

    // ✅ Handle custom port
    let finalRules = [...rules];
    if (rules.includes("__custom")) {
      const { port } = await inquirer.prompt([
        { type: "input", name: "port", message: "Enter TCP port:" }
      ]);
      finalRules = finalRules.filter(r => r !== "__custom");
      finalRules.push(port);
    }

    // ✅ Save into DB
    await createRole(server.name, name, finalRules);

    console.log(`\n✅ Role '${name}' created for server ${server.name}\n`);
  });
