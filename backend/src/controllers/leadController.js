const Lead = require('../models/Lead');

exports.getLeads = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const filter = { businessId: req.user.businessId };
    if (status) filter.status = status;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
    const total = await Lead.countDocuments(filter);
    const leads = await Lead.find(filter)
      .populate('callId', 'createdAt duration status')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, data: leads, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

exports.getLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, businessId: req.user.businessId })
      .populate('callId').populate('assignedTo', 'name email');
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, data: lead });
  } catch (error) { next(error); }
};

exports.createLead = async (req, res, next) => {
  try {
    if (!req.body.name || !req.body.phone) {
      return res.status(400).json({ success: false, message: 'Name and phone are required' });
    }
    const lead = await Lead.create({ ...req.body, businessId: req.user.businessId });
    res.status(201).json({ success: true, data: lead });
  } catch (error) { next(error); }
};

exports.updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, businessId: req.user.businessId },
      req.body, { new: true, runValidators: true }
    );
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, data: lead });
  } catch (error) { next(error); }
};

exports.deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOneAndDelete({ _id: req.params.id, businessId: req.user.businessId });
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, message: 'Lead deleted' });
  } catch (error) { next(error); }
};
