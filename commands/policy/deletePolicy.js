import { Command } from "commander";
import inquirer from "inquirer";
import { selectServer } from "../../utils/client/selectServer.js";
import { deletePolicy } from "../../repository/policy/policy.js";
import chalk from "chalk";

export default new Command("delete")
  .description("Delete policy for a server")
  .action(async () => {

    const server = await selectServer();
    if (!server) return;

    const { confirm } = await inquirer.prompt([
      { type: "confirm", name: "confirm", message: `Delete policy for ${server.name}?`, default: false }
    ]);

    if (!confirm) return console.log(chalk.yellow("\nCancelled.\n"));

    await deletePolicy(server.name);

    console.log(chalk.red(`\n🗑 Policy removed for ${server.name}\n`));
  });
