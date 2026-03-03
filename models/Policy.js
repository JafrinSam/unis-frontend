import mongoose from "mongoose";

const policySchema = new mongoose.Schema({
  serverName: { type: String, required: true, unique: true },

  nat: { type: Boolean, default: true },
  subnet: { type: String, default: "10.8.0.0/24" },

  default: { type: String, enum: ["accept", "drop"], default: "accept" },

  dnsLeakProtection: { type: Boolean, default: false },
  dnsAllow: { type: [String], default: [] },

  isolateClients: { type: Boolean, default: false },

  allowTo: { type: [String], default: [] },
  allowFrom: { type: [String], default: [] },

  // ✅ NEW POLICY SETTINGS
  allowLANAccess: { type: Boolean, default: false },
  antiDDoS: { type: Boolean, default: false },
  allowedNetworks: { type: [String], default: [] },
  blockedNetworks: { type: [String], default: [] },
  deniedServices: { type: [String], default: [] }

}, { timestamps: true });

export const Policy = mongoose.model("Policy", policySchema);
