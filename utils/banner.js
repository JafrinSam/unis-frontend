import chalk from "chalk";

export function printBanner() {
  const art = `
██╗    ██╗ ██████╗    ████████╗ ██████╗  ██████╗ ██╗     
██║    ██║██╔════╝    ╚══██╔══╝██╔═══██╗██╔═══██╗██║     
██║ █╗ ██║██║  ███╗█████╗██║   ██║   ██║██║   ██║██║     
██║███╗██║██║   ██║╚════╝██║   ██║   ██║██║   ██║██║     
╚███╔███╔╝╚██████╔╝      ██║   ╚██████╔╝╚██████╔╝███████╗
 ╚══╝╚══╝  ╚═════╝       ╚═╝    ╚═════╝  ╚═════╝ ╚══════╝
                                                         
`;

  console.log(chalk.cyan(art));
  console.log(chalk.green.bold("WireGuard RBAC Tool - Node.js Version\n"));
}
