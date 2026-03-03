import { Command } from "commander";
import inquirer from "inquirer";
import chalk from "chalk";

import { selectServer } from "../../utils/client/selectServer.js";


// Firewall Actions
import { dryRunFirewallAction } from "./dry-run.js";
import { applyFirewallAction } from "./apply.js";
import { diffFirewallAction } from "./diff.js";
import { rollbackFirewallAction } from "./rollback.js";
import { removeFirewallAction } from "./remove.js";

export default new Command("manage")
  .description("Interactive firewall control panel")
  .action(async () => {
    
    while (true) {
     
      const { action } = await inquirer.prompt([
        {
          type: "list",
          name: "action",
          message: `Select a firewall action:`,
          choices: [
            
            { name: "Dry-Run / Preview Rule Set", value: "dry" },
            { name: "Apply / Enforce Firewall", value: "apply" },
            { name: "Show Drift (DB vs Live)", value: "diff" },
            { name: "Rollback to Previous Snapshot", value: "rollback" },
            { name: "Remove Firewall Rules", value: "remove" },
            new inquirer.Separator(),
            { name: "⬅ Exit", value: "exit" }
          ]
        }
      ]);

      switch (action) {
       
        case "dry":     await dryRunFirewallAction(); break;
        case "apply":   await applyFirewallAction(); break;
        case "diff":    await diffFirewallAction(); break;
        case "rollback":await rollbackFirewallAction(); break;
        case "remove":  await removeFirewallAction(); break;

        case "exit":
          console.log(chalk.yellow("\n👋 Exiting Firewall Manager.\n"));
          return;
      }
    }
  });
