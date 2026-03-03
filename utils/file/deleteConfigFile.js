import fs from "fs";
import path from "path";
import ora from "ora";


/**
 * Helper: Delete config file
 * @param {string} configPath
 */


export async function deleteConfig(iface) {
  const spinner = ora(`Deleting config for "${iface}"...`).start();

  try {
    const configPath = path.join(process.env.CONFIG_PATH, `${iface}.conf`);

    if (!fs.existsSync(configPath)) {
      spinner.fail(`Config not found: ${configPath}`);
      return false;
    }

    fs.unlinkSync(configPath);
    spinner.succeed(`Config deleted: ${configPath}`);
    return true;
  } catch (err) {
    spinner.fail(`Failed to delete config: ${err}`);
    return false;
  }
}