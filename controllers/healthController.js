import mongoose from "mongoose";

export const healthCheck = (req, res) => {
  if (mongoose.connection.readyState === 1) {
    return res.status(200).json({ status: "ok" });
  }
  return res.status(503).json({ status: "unavailable" });
};
