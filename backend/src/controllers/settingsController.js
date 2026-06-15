const Settings = require('../models/Settings');
const Business = require('../models/Business');

exports.getSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne({ businessId: req.user.businessId });
    if (!settings) settings = await Settings.create({ businessId: req.user.businessId });
    const business = await Business.findById(req.user.businessId);
    res.json({ success: true, data: { settings, business } });
  } catch (error) { next(error); }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const settings = await Settings.findOneAndUpdate(
      { businessId: req.user.businessId },
      req.body, { new: true, upsert: true, runValidators: true }
    );
    res.json({ success: true, data: settings });
  } catch (error) { next(error); }
};

exports.updateBusiness = async (req, res, next) => {
  try {
    const business = await Business.findByIdAndUpdate(req.user.businessId, req.body, { new: true });
    res.json({ success: true, data: business });
  } catch (error) { next(error); }
};
