import { Command } from "commander";
import {manageWGServers} from "./utils/manageWGServers.js"


export const manageServer = new Command("manage")
  .description("Manage WireGuard servers")
  .action(async () => {
    await manageWGServers();
    process.exit(0);
  });

export const deleteServer = new Command("delete")
  .description("delete vpn sever")
  .action(
    async()=>{
      await handleServerDelete()
      process.exit(0)
    }
  )
