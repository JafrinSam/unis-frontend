import { execSync } from "child_process";

export function generateKeyPair() {
  try {
    // Generate private key
    const privateKey = execSync("wg genkey", { encoding: "utf8" }).trim();

    // Generate public key from private key
    const publicKey = execSync(`echo "${privateKey}" | wg pubkey`, {
      encoding: "utf8",
      shell: "/bin/bash"
    }).trim();

    return { privateKey, publicKey };

  } catch (error) {
    console.error("Error generating WireGuard key pair:", error);
    return null;
  }
}
