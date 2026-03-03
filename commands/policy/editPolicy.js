// commands/policy/editPolicy.js
import { Command } from "commander";
import inquirer from "inquirer";
import chalk from "chalk";
import { selectServer } from "../../utils/client/selectServer.js";
import { getPolicy, updatePolicy } from "../../repository/policy/policy.js";

export default new Command("edit")
  .description("Edit firewall policy for a server")
  .action(async () => {
    const server = await selectServer();
    if (!server) return;

    const policy = await getPolicy(server.name);
    if (!policy) {
      console.log(chalk.red(`\n❌ No policy exists.`));
      console.log(chalk.yellow(`➡ Run: wgtool policy create\n`));
      return;
    }

    console.log(chalk.cyan(`\nEditing Policy for: ${server.name}\n`));

    // ✅ FIXED: policy is already plain object
    let data = { ...policy };

    // Remove meta fields if present
    delete data._id;
    delete data.__v;
    delete data.server;
    delete data.createdAt;
    delete data.updatedAt;

    let editing = true;

    while (editing) {
      const { field } = await inquirer.prompt([
        {
          type: "list",
          name: "field",
          message: "Select setting to edit:",
          choices: [
            { name: `NAT: ${data.nat}`, value: "nat" },
            { name: `Subnet: ${data.subnet}`, value: "subnet" },
            { name: `Default Policy: ${data.default}`, value: "default" },

            { name: `DNS Leak Protection: ${data.dnsLeakProtection}`, value: "dnsLeakProtection" },
            { name: `Allowed DNS: ${data.dnsAllow.join(", ") || "none"}`, value: "dnsAllow" },

            { name: `Client Isolation: ${data.isolateClients}`, value: "isolateClients" },

            { name: `Allow outbound → ${data.allowTo.join(", ") || "none"}`, value: "allowTo" },
            { name: `Allow inbound ← ${data.allowFrom.join(", ") || "none"}`, value: "allowFrom" },

            { name: `Allow LAN Access: ${data.allowLANAccess}`, value: "allowLANAccess" },
            { name: `Anti-DDoS: ${data.antiDDoS}`, value: "antiDDoS" },

            { name: `Allowed Networks: ${data.allowedNetworks.join(", ") || "none"}`, value: "allowedNetworks" },
            { name: `Blocked Networks: ${data.blockedNetworks.join(", ") || "none"}`, value: "blockedNetworks" },

            { name: `Denied Services: ${data.deniedServices.join(", ") || "none"}`, value: "deniedServices" },

            new inquirer.Separator(),
            { name: "✅ Save & Apply", value: "save" },
            { name: "❌ Cancel (no changes)", value: "cancel" }
          ]
        }
      ]);

      if (field === "cancel") {
        console.log(chalk.yellow("\n🚫 No changes saved.\n"));
        return;
      }

      if (field === "save") {
        await updatePolicy(server.name, data);
        console.log(chalk.green("\n✅ Policy updated successfully.\n"));
        return;
      }

      // ---- FIELD EDITING LOGIC ----
      if (typeof data[field] === "boolean") {
        data[field] = !data[field]; // toggle
      } else if (Array.isArray(data[field])) {
        const { value } = await inquirer.prompt([
          { type: "input", name: "value", message: "Enter values (comma separated):" }
        ]);
        data[field] = value.split(",").map(v => v.trim()).filter(Boolean);
      } else if (field === "default") {
        const { value } = await inquirer.prompt([
          { type: "list", name: "value", choices: ["accept", "drop"], default: data.default }
        ]);
        data[field] = value;
      } else {
        const { value } = await inquirer.prompt([
          { type: "input", name: "value", default: data[field] }
        ]);
        data[field] = value;
      }

      console.log(chalk.green(`\n✔ Updated: ${field}\n`));
    }
  });
