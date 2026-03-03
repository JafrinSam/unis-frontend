import { Command } from "commander";
import createRoleCmd from "./createRole.js";
import listRolesCmd from "./listRoles.js";
import updateRoleCmd from "./updateRole.js";
import deleteRoleCmd from "./deleteRole.js";

const role = new Command("role")
  .description("Manage VPN roles per server");

role.addCommand(createRoleCmd);
role.addCommand(listRolesCmd);
role.addCommand(updateRoleCmd);
role.addCommand(deleteRoleCmd);

export default role;
