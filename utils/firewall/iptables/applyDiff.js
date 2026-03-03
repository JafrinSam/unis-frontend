// firewall/applyDiff.js
import { exec } from "child_process";
import chalk from "chalk";
import { diffRules } from "./diff.js";
import { FirewallState } from "../models/FirewallState.js";

function run(cmd) {
  return new Promise((resolve, reject) =>
    exec(cmd, (err) => err ? reject(cmd) : resolve())
  );
}

/**
 * Apply incremental firewall change for a single interface
 */
export async function applyFirewallDiff(iface, targetRules) {
  let state = await FirewallState.findOne({ iface });
  if (!state) state = await FirewallState.create({ iface });

  const { currentRules } = state;
  const { toAdd, toRemove } = diffRules(currentRules, targetRules);

  console.log(chalk.blue(`\n🔍 Diff for ${iface}`));
  console.log(chalk.green(`+${toAdd.length} to add`));
  console.log(chalk.red(`-${toRemove.length} to remove`));

  for (const rule of toRemove) {
    try { await run(rule.replace("-A", "-D")); } catch {}
  }
  for (const rule of toAdd) {
    await run(rule);
  }

  state.currentRules = targetRules;
  state.targetRules = targetRules;
  state.lastAppliedAt = new Date();
  await state.save();

  console.log(chalk.green(`✅ Firewall synced for ${iface}\n`));
}
