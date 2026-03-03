import mongoose from "mongoose";

const vpnRoleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  iface: { type: String, required: true }, // wg0, wg1, etc. (server reference)
  clientsId:{ type:String, required:true},

  // services / ports list
  rules: {
    type: [String], // ["ssh","https","3000"]
    default: []
  },

  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// enforce: unique role per server
vpnRoleSchema.index({ iface: 1, name: 1 }, { unique: true });

export const VPNRole = mongoose.model("VPNRole", vpnRoleSchema);
