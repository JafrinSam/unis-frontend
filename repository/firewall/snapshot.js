// repository/firewall/snapshot.js
import { FirewallSnapshot } from "../../models/FirewallSnapshot.js";

export async function saveSnapshot(server, checksum, script) {
  return FirewallSnapshot.create({ server, checksum, script });
}

export async function getLatestSnapshot(server) {
  return FirewallSnapshot.findOne({ server }).sort({ appliedAt: -1 }).lean();
}

export async function getSnapshotHistory(server, limit = 5) {
  return FirewallSnapshot.find({ server }).sort({ appliedAt: -1 }).limit(limit).lean();
}

export async function getSnapshotByChecksum(server, checksum) {
  return FirewallSnapshot.findOne({ server, checksum }).lean();
}

export async function clearSnapshots(server) {
  return FirewallSnapshot.deleteMany({ server });
}