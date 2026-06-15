const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect — verifies the Bearer JWT and attaches the user to req.user.
 * Returns 401 if token is missing, invalid, expired, or user is inactive.
 */
const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: 'Not authorized, no token' });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'aivh_secret_2024'
    );

    const user = await User.findById(decoded.id).select('-password');

    if (!user || !user.isActive) {
      return res
        .status(401)
        .json({ success: false, message: 'User not found or inactive' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ success: false, message: 'Token invalid or expired' });
  }
};

/**
 * adminOnly — must be used after protect.
 * Rejects non-admin users with 403.
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  return res
    .status(403)
    .json({ success: false, message: 'Admin access required' });
};

module.exports = { protect, adminOnly };
