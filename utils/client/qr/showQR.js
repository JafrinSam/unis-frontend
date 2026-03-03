import qrcode from "qrcode-terminal";
import { buildClientConfig } from "./buildClientConfig.js";

export async function showClientQRFromDB(clientId) {
  const config = await buildClientConfig(clientId);

  console.log("\n📱 Scan This With WireGuard Mobile:\n");
  qrcode.generate(config, { small: true });

  console.log("\n🔐 Client config reconstructed directly from DB.\n");
}
