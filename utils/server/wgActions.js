import { exec } from "child_process";
import fs from "fs";
import path from "path";
import ora from "ora";
import chalk from "chalk";

// Promisify exec
function run(cmd) {
  return new Promise((resolve, reject) => {
    exec(cmd, (error, stdout, stderr) => {
      if (error) return reject(stderr || error.message);
      resolve(stdout.trim());
    });
  });
}

/**
 * Safely Start WireGuard server
 */
export async function startWG(iface, configPath) {
  const spinner = ora(`Starting WireGuard server "${iface}"...`).start();

  try {
    if (!configPath) {
      configPath = path.join(process.env.CONFIG_PATH, `${iface}.conf`);
    }

    if (!fs.existsSync(configPath)) {
      spinner.fail(`Config not found: ${configPath}`);
      throw new Error(`Config not found`);
    }

    await run(`sudo wg-quick up ${configPath}`);
    spinner.succeed(`"${iface}" started successfully`);
  } catch (err) {
    spinner.fail(`Failed to start "${iface}": ${err}`);
  }
}

/**
 * Safely Stop WireGuard server
 */
export async function stopWG(iface) {
  const spinner = ora(`Stopping WireGuard server "${iface}"...`).start();

  try {
    await run(`sudo wg-quick down ${iface}`);
    spinner.succeed(`"${iface}" stopped successfully`);
  } catch (err) {
    spinner.fail(`Failed to stop "${iface}": ${err}`);
  }
}

/**
 * Restart WireGuard server
 */
export async function restartWG(iface, configPath) {
  const spinner = ora(`Restarting "${iface}"...`).start();

  try {
    await stopWG(iface);
    await startWG(iface, configPath);
    spinner.succeed(`"${iface}" restarted`);
  } catch (err) {
    spinner.fail(`Restart failed: ${err}`);
  }
}

/**
 * Check status of WireGuard Interface
 */
export async function statusWG(iface) {
  const spinner = ora(`Checking status of "${iface}"...`).start();

  try {
    const output = await run(`sudo wg show ${iface}`);
    spinner.stop();
    console.log(chalk.cyan(`\n📊 Status for "${iface}":\n`));
    console.log(output || "No info, interface may not be running.");
  } catch (err) {
    spinner.fail(`"${iface}" is not running or not found`);
  }
}

/**
 * Enable auto-start on system boot
 */
export async function enableAutoStart(iface) {
  const spinner = ora(`Enabling auto-start for "${iface}"...`).start();

  try {
    await run(`sudo systemctl enable wg-quick@${iface}`);
    spinner.succeed(`Auto-start enabled for "${iface}"`);
  } catch (err) {
    spinner.fail(`Failed to enable auto-start: ${err}`);
  }
}

/**
 * Disable auto-start on system boot
 */
export async function disableAutoStart(iface) {
  const spinner = ora(`Disabling auto-start for "${iface}"...`).start();

  try {
    await run(`sudo systemctl disable wg-quick@${iface}`);
    spinner.succeed(`Auto-start disabled for "${iface}"`);
  } catch (err) {
    spinner.fail(`Failed to disable auto-start: ${err}`);
  }
}

/**
 * Stop and Remove Systemd Service for a WG server
 */
export async function removeSystemd(iface) {
  const spinner = ora(`Removing systemd service for "${iface}"...`).start();

  try {
    await run(`sudo systemctl stop wg-quick@${iface}`);
    await run(`sudo systemctl disable wg-quick@${iface}`);

    const serviceFile = `/etc/systemd/system/wg-${iface}.service`;

    if (fs.existsSync(serviceFile)) {
      fs.unlinkSync(serviceFile);
    }

    await run("sudo systemctl daemon-reload");
    spinner.succeed(`Systemd entry removed for "${iface}"`);
  } catch (err) {
    spinner.fail(`Failed to remove systemd service: ${err}`);
  }
}

