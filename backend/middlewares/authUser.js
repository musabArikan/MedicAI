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

const authUser = async (req, res, next) => {
  try {
    const token = extractToken(req, "token");
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login again.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (
      !decoded ||
      typeof decoded !== "object" ||
      !decoded.id ||
      (decoded.role && decoded.role !== "user")
    ) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login again.",
      });
    }

    req.userId = decoded.id;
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

export default authUser;
