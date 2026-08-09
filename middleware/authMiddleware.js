const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token missing or unauthorized' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'super_secret_asn_jwt_key_2026', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Access denied: role '${req.user.role}' lacks sufficient permissions` });
    }
    next();
  };
};

module.exports = { authenticateToken, authorizeRoles };
