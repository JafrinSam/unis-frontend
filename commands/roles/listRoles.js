import { Command } from "commander";
import { selectServer } from "../../utils/client/selectServer.js";
import { listRoles } from "../../repository/roles/roles.js";
import chalk from "chalk";
import inquirer from "inquirer";

export default new Command("list")
  .description("List roles for a server")
  .action(async () => {

    const server = await selectServer();
    if (!server) return;

    const roles = await listRoles(server.name);

    console.log(chalk.cyan(`\n🎭 Roles configured for VPN Server: ${server.name}\n`));

    if (!roles.length) {
      console.log(chalk.yellow("⚠ No roles defined for this server.\n"));
      return;
    }

    // Pretty table-style display
    roles.forEach(r => {
      console.log(
        chalk.green("• ") +
        chalk.bold(r.name) +
        chalk.white("  →  ") +
        chalk.blue(`[ ${r.rules.join(", ")} ]`)
      );
    });

    console.log(chalk.gray(`\nTotal Roles: ${roles.length}\n`));

    // Optional: Ask user if they want to manage a role
    const { manage } = await inquirer.prompt([
      {
        type: "confirm",
        name: "manage",
        message: "Do you want to view details or modify a role?",
        default: false
      }
    ]);

    if (!manage) return;

    const { selectedRole } = await inquirer.prompt([
      {
        type: "list",
        name: "selectedRole",
        message: "Select a role to view/manage:",
        choices: roles.map(r => ({
          name: `${r.name} → [ ${r.rules.join(", ")} ]`,
          value: r.name
        }))
      }
    ]);

    console.log(chalk.magenta(`\nℹ Role Selected: ${selectedRole}`));
    console.log(chalk.gray("Next step: You can implement edit/delete UI here.\n"));
  });
