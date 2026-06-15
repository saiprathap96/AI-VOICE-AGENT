const User = require('../models/User');

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find({ businessId: req.user.businessId }).select('-password');
    res.json({ success: true, data: users });
  } catch (error) { next(error); }
};

exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'Name, email, password required' });
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ success: false, message: 'Email already exists' });
    const user = await User.create({ name, email, password, role: role || 'staff', businessId: req.user.businessId, phone });
    res.status(201).json({ success: true, data: user.toJSON() });
  } catch (error) { next(error); }
};

exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, businessId: req.user.businessId },
      req.body, { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) { next(error); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot delete yourself' });
    }
    await User.findOneAndDelete({ _id: req.params.id, businessId: req.user.businessId });
    res.json({ success: true, message: 'User deleted' });
  } catch (error) { next(error); }
};
