// commands/firewall/index.js
import { Command } from "commander";
import apply from "./apply.js";
import diff from "./diff.js";
import rollback from "./rollback.js";
import persist from "./persist.js";
import dryRun from "./dry-run.js";
import remove from "./remove.js";
import manage from "./manage.js";
import applyClient from "./clients/clients-apply.js"
import parse from "./parse.js";

const firewall = new Command("firewall")
  .description("NFT Firewall Management");

firewall.addCommand(apply);
firewall.addCommand(diff);
firewall.addCommand(rollback);
firewall.addCommand(persist)
firewall.addCommand(dryRun)
firewall.addCommand(remove)
firewall.addCommand(manage)
firewall.addCommand(applyClient)
firewall.addCommand(parse)

export default firewall;
