import { Policy } from "../../models/Policy.js";

export function getPolicy(serverName) {
  return Policy.findOne({ serverName }).lean();
}

export function createPolicy(serverName, data) {
  return Policy.create({ serverName, ...data });
}

export function updatePolicy(serverName, data) {
  return Policy.findOneAndUpdate(
    { serverName },
    { $set: data },
    { new: true }
  );
}

export function deletePolicy(serverName) {
  return Policy.deleteOne({ serverName });
}
