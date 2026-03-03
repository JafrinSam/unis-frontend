import chalk from "chalk";
import { Server } from "../../models/Server.js";

export async function createServer(name,
      ip,
      listenPort,
      privateKey,
      publicKey,
      config){
    try {
        if (!ip && !listenPort && !privateKey && !publicKey && !config){
            throw error("data is incomplete")
        }
        const server = await Server.create({
            name,
            ip,
            listenPort,
            privateKey,
            publicKey,
            config
        });

        return {success:true}
    } catch (error) {
        console.error(error)
        return {success:false, message:error.message}
    }
}

export async function updateServerStatus(id, status) {
  try {
    const updatedServer = await Server.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedServer) {
      console.log(chalk.redBright("❌ Server not found!"));
      return null;
    }

    console.log(chalk.green(`✅ Server status updated to: ${status}`));
    return updatedServer;
  } catch (error) {
    console.error(chalk.redBright(`❌ Error updating server status: ${error.message}`));
    return null;
  }
}
