import { Command } from "commander";
import addClient from "./add-client.js"
import manageclients from "./manageClients.js"

const client = new Command("client")
                    .description("Manage Vpn Client");

client.addCommand(addClient)
client.addCommand(manageclients)        

export default client
