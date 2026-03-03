import { Command } from "commander";
import { selectServer } from "../../../utils/client/selectServer.js";
import { updateClientFirewall } from "../../../utils/firewall/nftables/client/updateClientFirewall.js";

export default new Command("update-client")
  .description("Rebuild and apply firewall rules for all clients on a server")
  .action(async () => {
    const server = await selectServer();
    if (!server) return;
    await updateClientFirewall(server.name);
  });
