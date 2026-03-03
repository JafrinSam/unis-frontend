import { Command } from "commander";
import createPolicyCmd from "./createPolicy.js";
import editPolicyCmd from "./editPolicy.js";
import deletePolicyCmd from "./deletePolicy.js";
import showPolicyCmd from "./showPolicy.js";

const policy = new Command("policy")
  .description("Manage firewall / routing policy for a VPN server");

policy.addCommand(createPolicyCmd);
policy.addCommand(editPolicyCmd);
policy.addCommand(deletePolicyCmd);
policy.addCommand(showPolicyCmd);

export default policy;
