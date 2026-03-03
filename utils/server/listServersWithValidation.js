import { exec } from "child_process";
import chalk from "chalk";
import { Server } from "../../models/Server.js";

function run(cmd) {
  return new Promise((resolve, reject) => {
    exec(cmd, (err, stdout, stderr) => {
      if (err) return reject(stderr || err.message);
      resolve(stdout.trim());
    });
  });
}

export async function listServersWithValidation() {
  console.log(chalk.blue("\n📍 Fetching WireGuard servers...\n"));

  // 1. Fetch from DB
  const servers = await Server.find({});
  const dbInterfaces = servers.map(s => s.name);

  // 2. Detect running WG interfaces
  let running = [];
  try {
    const output = await run("wg show interfaces");
    running = output ? output.split(/\s+/) : [];
  } catch {
    running = []; // no interface running
  }

  // 3. Detect Orphans
  const orphans = running.filter(iface => !dbInterfaces.includes(iface));

  // ✅ Show saved servers
  console.log(chalk.bold("💾 Registered Servers (DB):"));
  if (servers.length === 0) console.log(chalk.yellow("No servers registered in DB.\n"));
  else {
    servers.forEach(s => {
      const isRunning = running.includes(s.name);
      console.log(`${isRunning ? "🟢" : "⚪"} ${chalk.green(s.name)} - ${s.ip}:${s.listenPort}`);
    });
    console.log();
  }

  // 🔥 Show running servers
  console.log(chalk.bold("🟢 Running WireGuard Servers (System):"));
  if (running.length === 0) console.log(chalk.yellow("No WireGuard interfaces running.\n"));
  else {
    running.forEach(iface => {
      console.log(`🟢 ${iface}`);
    });
    console.log();
  }

  // ❗ Show orphan servers
  console.log(chalk.bold("❗ Orphan Servers (Running but NOT Registered):"));
  if (orphans.length === 0) console.log(chalk.green("No orphan WireGuard servers found.\n"));
  else {
    orphans.forEach(iface => console.log(`🔴 ${iface}`));
    console.log();
  }
}
