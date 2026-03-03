import fs from "fs";
import { execSync } from "child_process";
import chalk from "chalk";
import ora from "ora";

export async function enableFirewallPersistence() {
  const spinner = ora({
    text: "Preparing firewall persistence...",
    spinner: "dots"
  }).start();

  try {
    spinner.text = "Creating persistent firewall directory...";
    execSync(`sudo mkdir -p /etc/nftables.d`, { stdio: "ignore" });

    spinner.text = "Checking nftables.conf include directive...";
    const nftConf = "/etc/nftables.conf";
    const includeLine = `include "/etc/nftables.d/*.nft"`;

    let content = fs.readFileSync(nftConf, "utf8");
    if (!content.includes(includeLine)) {
      content = `${content.trim()}\n\n${includeLine}\n`;
      fs.writeFileSync(nftConf, content);
    }

    spinner.succeed(chalk.green("✅ Include directive OK"));

    spinner.start("Creating systemd service...");
    const serviceFile = "/etc/systemd/system/wg-firewall-restore.service";
    const serviceContent = `
[Unit]
Description=Restore WireGuard NFT Firewall Rules
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
ExecStart=/usr/sbin/nft -f /etc/nftables.conf

[Install]
WantedBy=multi-user.target
`.trim();

    fs.writeFileSync(serviceFile, serviceContent, { mode: 0o644 });
    spinner.succeed(chalk.green("✅ Systemd service created"));

    spinner.start("Reloading systemd...");
    execSync(`sudo systemctl daemon-reload`, { stdio: "ignore" });

    spinner.start("Enabling firewall auto-restore...");
    execSync(`sudo systemctl enable wg-firewall-restore.service`, { stdio: "ignore" });

    spinner.start("Restarting nftables...");
    execSync(`sudo systemctl restart nftables`, { stdio: "ignore" });

    spinner.succeed(chalk.green("✅ NFT firewall persistence enabled successfully!\n"));

  } catch (err) {
    spinner.fail(chalk.red(`❌ Error: ${err.message}`));
  }
}
