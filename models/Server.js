import mongoose from "mongoose";

const serverSchema = new mongoose.Schema({
  name: { type: String, required: true },
  ip: { type: String, required: true },
  listenPort: { type: Number, required: true, default: 51820 },
  privateKey: { type: String, required: true },
  publicKey: { type: String, required: true },
  config: { type: String, required: true },
  status: { type: String, 
            enum: ["active", "inactive","deleted"], 
            default: "inactive" 
          },
  os: { type: String, enum: ["linux", "mac", "windows"], default: "linux" },
  
},{
  timestamps:true
}
);

export const Server = mongoose.model("Server", serverSchema);
