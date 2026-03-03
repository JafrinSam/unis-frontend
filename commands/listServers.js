import { Command } from "commander";
import chalk from "chalk";
import { Server } from "../models/Server.js";
import { listServersWithValidation } from "../utils/server/listServersWithValidation.js";

const listServers = new Command("list")
  .description("List all WireGuard servers from MongoDB")
  .action(async () => {
    const servers = await Server.find();

    if (!servers.length) {
      console.log(chalk.red("No servers found."));
      return;
    }

    await listServersWithValidation()
    
  });

export default listServers;
