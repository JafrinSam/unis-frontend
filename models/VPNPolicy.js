// models/VPNPolicy.js
import mongoose from "mongoose";

const vpnPolicySchema = new mongoose.Schema({
  iface: { type: String, required: true, unique: true },
  policy: { type: Object, required: true }, // the JSON policy
}, { timestamps: true });

export const VPNPolicy = mongoose.model("VPNPolicy", vpnPolicySchema);
