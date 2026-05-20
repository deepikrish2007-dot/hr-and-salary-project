import jwt from "jsonwebtoken";

const JWT_SECRET = "hr_management_secret_key_2024_secure";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access Denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token." });
  }
};

export const requireHR = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Access restricted to HR Admin only." });
  }
  next();
};

export const requireEmployee = (req, res, next) => {
  if (req.user?.role !== "employee" && req.user?.role !== "admin") {
    return res.status(403).json({ message: "Access denied." });
  }
  next();
};

export { JWT_SECRET };
