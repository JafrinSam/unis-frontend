import { Command } from "commander";
import inquirer from "inquirer";
import chalk from "chalk";

import {handleServerDelete} from "./handleServerDelete.js"
import {manageWGServers} from "./utils/manageWGServers.js"
import {listServersWithValidation} from "../../utils/server/listServersWithValidation.js"

const server = new Command("server")
  .description("Interactive Server Control Panel")
  .action(async () => {
    console.log(chalk.cyan("\n🧠 WireGuard Server Control Panel\n"));

    const { action } = await inquirer.prompt([
      {
        type: "list",
        name: "action",
        message: "Select an action:",
        choices: [
          
          { name: "📜 List Servers", value: "list" },
          { name: "🛠 Manage Server (Start/Stop/Restart)", value: "manage" },
          { name: "❌ Delete Server", value: "delete" },
          new inquirer.Separator(),
          { name: "⬅ Exit", value: "exit" }
        ]
      }
    ]);

    switch (action) {
      case "list":
        await listServersWithValidation();
        break;

      case "manage":
        await manageWGServers();
        break;

      case "delete":
        await handleServerDelete();
        break;

      case "exit":
        console.log(chalk.yellow("\n👋 Exiting\n"));
        break;

      default:
        console.log(chalk.red("\nInvalid Option\n"));
    }

  });

export default server;
