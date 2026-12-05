// auth.js - checks the login token and the role
const jwt = require("jsonwebtoken");

// must be logged in
function requireLogin(req, res, next) {
  const header = req.headers.authorization;
  if (!header) {
    return res.status(401).json({ error: "Please log in first" });
  }

  // header looks like "Bearer <token>"
  const token = header.split(" ")[1];

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

// must be an admin (use after requireLogin)
function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admins only" });
  }
  next();
}

module.exports = { requireLogin, requireAdmin };
