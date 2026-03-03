import fs from "fs";
import path from "path";
import ora from "ora";
import chalk from "chalk";

export async function saveConfigToFile(fileName, content) {
  const basePath = process.env.CONFIG_PATH || "./configs/servers";
  const fullPath = path.join(basePath, fileName);

  const spinner = ora({
      text: "Saving configuration file...",
      spinner: "arrow3"
    }).start();

  try {
    fs.mkdirSync(basePath, { recursive: true });
    fs.writeFileSync(fullPath, content);

    spinner.succeed(chalk.green(`Config file saved: ${fullPath}`));
    return fullPath;
  } catch (err) {
    spinner.fail(chalk.red("Failed to save config file!"));
    throw new Error(err.message);
  }
}
