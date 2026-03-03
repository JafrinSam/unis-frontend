import { Command } from "commander";
import inquirer from "inquirer";
import { selectServer } from "../../utils/client/selectServer.js";
import { listRoles, deleteRole } from "../../repository/roles/roles.js";

export default new Command("delete")
  .description("Delete a role")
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

    await deleteRole(role._id);
    console.log(`🗑️ Role '${role.name}' deleted`);
  });
