import { Command } from "commander";
import inquirer from "inquirer";
import chalk from "chalk";
import { enableFirewallPersistence } from "../../utils/firewall/nftables/enablePersistence.js";

export default new Command("persist")
  .description("Enable persistent NFT firewall auto-restore on boot (optional)")
  .action(async () => {

    const { confirm } = await inquirer.prompt([
      {
        type: "confirm",
        name: "confirm",
        message: "Do you want to enable firewall persistence on reboot?",
        default: true
      }
    ]);

    if (!confirm) {
      console.log(chalk.yellow("\n⚠️ Persistence skipped — firewall WILL RESET after reboot.\n"));
      return;
    }

    await enableFirewallPersistence();
  });
