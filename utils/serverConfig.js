import {generateKeyPair} from "./generateKeyPair.js"


export function generateServerConfig(name, ip, port = 51820) {
  const { publicKey, privateKey } = generateKeyPair();

  const configText = `
[Interface]
PrivateKey = ${privateKey}
Address = ${ip}/24
ListenPort = ${port}
SaveConfig = true

# ${name} server config
`;

  return {
    privateKey: privateKey,
    publicKey: publicKey,
    configText
  };
}
