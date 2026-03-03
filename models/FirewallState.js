import mongoose from "mongoose";

const firewallStateSchema = new mongoose.Schema(
  {
    iface: { type: String, required: true, unique: true }, // wg0, wg1, etc.

    // All nft rules currently applied (so we can remove safely)
    currentRules: {
      type: [String],
      default: [] // array of nft 'add rule ...' statements
    },

    // Hash checksum of last policy → used to detect drift
    checksum: { type: String, required: true },

    appliedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const FirewallState = mongoose.model("FirewallState", firewallStateSchema);
