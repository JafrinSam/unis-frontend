// firewall/executor.js
import { exec } from "child_process";
import chalk from "chalk";

function run(cmd) {
  return new Promise((resolve, reject) => {
    exec(cmd, (err, stdout, stderr) => {
      if (err) return reject(stderr || err.message);
      resolve(stdout?.trim());
    });
  });
}

/**
 * Executes generated iptables commands safely.
 * @param {string[]} commands - iptables command strings
 */
export async function applyRules(commands) {
  console.log(chalk.blue(`\n⚡ Applying firewall policy...`));
  for (const cmd of commands) {
    if (!cmd || cmd.startsWith("#")) continue;
    try {
      await run(cmd);
    } catch (err) {
      console.log(chalk.red(`❌ Firewall apply failed at:`));
      console.log(chalk.yellow(cmd));
      console.log(chalk.red(err));
      throw err;
    }
  }
  console.log(chalk.green(`✅ Firewall applied successfully.\n`));
}

/**
 * Reverse rules (remove)
 */
export async function removeRules(commands) {
  console.log(chalk.yellow(`\n♻ Removing firewall rules...`));
  for (const cmd of commands) {
    if (!cmd || cmd.startsWith("#")) continue;
    try {
      await run(cmd);
    } catch (_) {}
  }
  console.log(chalk.green(`✅ Firewall cleaned.\n`));
}
