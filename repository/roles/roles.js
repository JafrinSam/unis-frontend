import { VPNRole } from "../../models/VPNRole.js";

export async function createRole(iface, name, rules = []) {
  return VPNRole.create({ iface, name, rules });
}

export async function listRoles(iface) {
  return VPNRole.find({ iface }).lean();
}

export async function updateRole(roleId, rules) {
  return VPNRole.findByIdAndUpdate(roleId, { rules }, { new: true });
}

export async function deleteRole(roleId) {
  return VPNRole.findByIdAndDelete(roleId);
}

export async function getRoleByName(iface, name) {
  return VPNRole.findOne({ iface, name }).lean();
}
