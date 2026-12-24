import User from "../models/user.model.js";

const readToken = (req) => {
  const authorization = req.get("Authorization");
  const candidate = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : authorization || req.query.token;
  return typeof candidate === "string" && candidate.trim()
    ? candidate.trim()
    : "";
};

export const authenticate = async (req, res, next) => {
  const token = readToken(req);
  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const user = await User.findOne({ token }).select("+token");
    if (!user) {
      return res.status(401).json({ message: "Invalid or expired session" });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error("Authentication lookup failed:", error);
    return res.status(500).json({ message: "Authentication failed" });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Administrator access required" });
  }
  return next();
};

export const requireUser = (req, res, next) => {
  if (req.user?.role !== "user") {
    return res.status(403).json({ message: "User account access required" });
  }
  return next();
};

export const requireRegisteredVehicle = (req, res, next) => {
  if (!req.user?.vehicle?.vehicleNumber) {
    return res.status(409).json({ message: "Register a vehicle to continue" });
  }
  return next();
};
