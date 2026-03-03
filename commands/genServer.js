import { Command } from "commander";
import chalk from "chalk";
import inquirer from "inquirer";
import { generateServerConfig } from "../utils/serverConfig.js";
import { Server } from "../models/Server.js";
import { createServer } from "../repository/server/server.js";
import { saveConfigToFile } from "../utils/file/saveConfigToFile.js";
import boxen from "boxen";

const genServer = new Command("gen-server")
  .description("Generate WireGuard server configuration interactively")
  .argument("[name]", "Server name")
  .argument("[ip]", "Server IP address")
  .action(async (name, ip) => {
    try {
      // Step 1: Prompt user if args are missing
      if (!name || !ip) {
        const answers = await inquirer.prompt([
          {
            type: "input",
            name: "name",
            message: "Enter server name:",
            validate: v => v ? true : "Server name cannot be empty"
          },
          {
            type: "input",
            name: "ip",
            message: "Enter server IP address:",
            validate: v => /^(\d{1,3}\.){3}\d{1,3}$/.test(v) ? true : "Enter a valid IP"
          }
        ]);
        name = answers.name;
        ip = answers.ip;
      }

      // Step 2: Fetch used ports from DB
      const usedPorts = (await Server.find({}, "listenPort")).map(s => s.listenPort);
      let port = 51820; // default port

      // Step 3: Check if default port is taken
      if (usedPorts.includes(port)) {
        console.log(chalk.red(`⚠️ Default port ${port} is already in use.`));
        const portAnswer = await inquirer.prompt([
          {
            type: "input",
            name: "port",
            message: "Choose a different port:",
            validate: function (value) {
              const valid = !isNaN(parseInt(value)) && parseInt(value) > 1024 && parseInt(value) < 65535;
              if (!valid) return "Enter a valid port number (1025-65535)";
              if (usedPorts.includes(parseInt(value))) return "Port already in use. Choose another one.";
              return true;
            }
          }
        ]);
        port = parseInt(portAnswer.port);
      }

      // Step 4: Generate server config
      const config = generateServerConfig(name, ip, port);

      console.log(chalk.blue("\n📄 Generated WireGuard Server Config:\n"));
      console.log(
          boxen(config.configText, {
            title: ` ${config.serverName} WireGuard Config `,
            titleAlignment: "center",
            padding: 1,
            margin: 1,
            borderStyle: "double",
            borderColor: "cyan"
          })
      );

      // Step 5: Save config file locally
      const fileName = `${name}.conf`;
      const filePath = await saveConfigToFile(fileName, config.configText);
      console.log(chalk.green(`\n📝 Config file saved at: ${filePath}`));

      // Step 6: Save to MongoDB
      const server = await createServer(
        name,
        ip,
        port,
        config.privateKey,
        config.publicKey,
        config.configText
      );

      if (server.success === true) {
        console.log(chalk.green("\n✅ Server config saved to MongoDB successfully!"));
      } else {
        console.log(chalk.red("\n❌ Error saving server to DB!"));
      }

    } catch (err) {
      console.log(chalk.red(`\n❌ Error: ${err.message}`));
    }
  });

export default genServer;
