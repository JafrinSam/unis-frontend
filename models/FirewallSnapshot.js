// models/FirewallSnapshot.js
import mongoose from "mongoose";

const snapshotSchema = new mongoose.Schema({
  server: { type: String, required: true },  // iface name (wg0)
  checksum: { type: String, required: true },
  script: { type: String, required: true },
  appliedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export const FirewallSnapshot = mongoose.model("FirewallSnapshot", snapshotSchema);
