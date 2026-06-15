const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Business = require('../models/Business');
const Settings = require('../models/Settings');

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET || 'aivh_secret_2024', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET || 'aivh_refresh_secret_2024', {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });
  return { accessToken, refreshToken };
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, businessName, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ success: false, message: 'Email already registered' });

    const business = await Business.create({
      name: businessName || `${name}'s Business`,
      email,
      phone: phone || '',
    });

    await Settings.create({ businessId: business._id });

    const user = await User.create({
      name, email, password, role: 'admin', businessId: business._id, phone,
    });

    const { accessToken, refreshToken } = generateTokens(user._id);
    user.lastLogin = new Date();
    await user.save();

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user: user.toJSON(), business, accessToken, refreshToken },
    });
  } catch (error) { next(error); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' });

    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (!user.isActive) return res.status(401).json({ success: false, message: 'Account is deactivated' });

    const { accessToken, refreshToken } = generateTokens(user._id);
    user.lastLogin = new Date();
    await user.save();

    const business = await Business.findById(user.businessId);

    res.json({
      success: true,
      message: 'Login successful',
      data: { user: user.toJSON(), business, accessToken, refreshToken },
    });
  } catch (error) { next(error); }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const business = await Business.findById(user.businessId);
    res.json({ success: true, data: { user, business } });
  } catch (error) { next(error); }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ success: false, message: 'No refresh token' });
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'aivh_refresh_secret_2024');
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ success: false, message: 'User not found' });
    const tokens = generateTokens(user._id);
    res.json({ success: true, data: tokens });
  } catch (error) { next(error); }
};
