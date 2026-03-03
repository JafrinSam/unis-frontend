import mongoose from "mongoose";

const vpnClientSchema = new mongoose.Schema({
  name: { type: String, required: true },

  iface: { type: String, required: true }, // wg0, wg1, etc.

  ip: { type: String, required: true }, // e.g., 10.8.0.5

  privateKey: { type: String, required: true },
  publicKey: { type: String, required: true },

  allowedIPs: { type: String, default: "0.0.0.0/0" },
  roles: {
    type: [String],  
    default: []      // ex: ["ssh", "http", "443", "developer"]
  },
  dns: { type: String, default: "" },

  status: { type: String, enum: ["active", "revoked"], default: "active" },

  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

export const VPNClient = mongoose.model("VPNClient", vpnClientSchema);
