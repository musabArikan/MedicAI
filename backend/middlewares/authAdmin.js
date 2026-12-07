import jwt from "jsonwebtoken";

const extractToken = (req, headerKey) => {
  const customToken = req.headers[headerKey];
  if (customToken) return customToken;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
};

const authAdmin = async (req, res, next) => {
  try {
    const atoken = extractToken(req, "atoken");
    if (!atoken) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login again.",
      });
    }

    const decoded = jwt.verify(atoken, process.env.JWT_SECRET);
    if (!decoded || typeof decoded !== "object" || decoded.role !== "admin") {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login again.",
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        error.name === "TokenExpiredError"
          ? "Session expired. Please login again."
          : "Invalid authorization token.",
    });
  }
};

export default authAdmin;
