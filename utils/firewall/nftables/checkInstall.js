// utils/firewall/nftables/checkInstall.js
import { execSync } from "child_process";
import inquirer from "inquirer";
import fs from "fs";
import chalk from "chalk";
import ora from "ora";

export async function ensureNftablesInstalled() {
  let spinner = ora("Checking nftables installation...").start();

  try {
    execSync("which nft", { stdio: "ignore" });
    spinner.succeed(chalk.green("✅ nftables is installed."));
  } catch {
    spinner.fail(chalk.red("❌ nftables is not installed."));

    const { install } = await inquirer.prompt([
      {
        type: "confirm",
        name: "install",
        message: "Would you like to install nftables?",
        default: true
      }
    ]);

    if (!install) {
      console.log(chalk.yellow("\n⚠ Cannot proceed without nftables.\n"));
      process.exit(1);
    }

    // Detect OS
    spinner = ora("Detecting Linux distro...").start();
    const osRelease = fs.readFileSync("/etc/os-release").toString();
    spinner.succeed("✅ Detected Linux distribution.");

    let installCmd = null;

    if (osRelease.includes("Ubuntu") || osRelease.includes("Debian")) {
      installCmd = "sudo apt update && sudo apt install -y nftables";
    } else if (osRelease.includes("Arch")) {
      installCmd = "sudo pacman -S --noconfirm nftables";
    } else if (osRelease.includes("Fedora") || osRelease.includes("CentOS") || osRelease.includes("RHEL")) {
      installCmd = "sudo dnf install -y nftables || sudo yum install -y nftables";
    } else {
      console.log(chalk.red("\n❌ Unsupported Linux distribution.\n"));
      process.exit(1);
    }

    spinner = ora("Installing nftables...").start();
    try {
      execSync(installCmd, { stdio: "ignore" });
      spinner.succeed(chalk.green("✅ nftables installed successfully."));
    } catch (err) {
      spinner.fail(chalk.red("❌ Failed to install nftables."));
      console.error(err.message);
      process.exit(1);
    }
  }

  // Ensure rule directory exists
  spinner = ora("Ensuring /etc/nftables.d exists...").start();
  try {
    if (!fs.existsSync("/etc/nftables.d")) {
      fs.mkdirSync("/etc/nftables.d", { recursive: true });
    }
    spinner.succeed(chalk.green("📁 /etc/nftables.d ready."));
  } catch (err) {
    spinner.fail(chalk.red("❌ Failed to create /etc/nftables.d"));
    console.error(err.message);
    process.exit(1);
  }
}
