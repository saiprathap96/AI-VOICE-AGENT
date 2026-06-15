const Call = require('../models/Call');
const Usage = require('../models/Usage');

exports.getUsage = async (req, res, next) => {
  try {
    const businessId = req.user.businessId;
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [monthlyCalls, completedCalls] = await Promise.all([
      Call.countDocuments({ businessId, createdAt: { $gte: startOfMonth } }),
      Call.find({ businessId, status: 'completed', createdAt: { $gte: startOfMonth } }).select('duration cost'),
    ]);
    const totalMinutes = Math.floor(completedCalls.reduce((s, c) => s + (c.duration || 0), 0) / 60);
    const estimatedCost = completedCalls.reduce((s, c) => s + (c.cost || 0), 0);

    const usage = await Usage.findOneAndUpdate(
      { businessId, month },
      {
        totalCalls: monthlyCalls,
        totalMinutes,
        estimatedCost: { calls: estimatedCost, total: estimatedCost },
        year: now.getFullYear()
      },
      { new: true, upsert: true }
    );

    res.json({
      success: true,
      data: {
        usage,
        month,
        summary: { calls: monthlyCalls, minutes: totalMinutes, cost: estimatedCost.toFixed(2) }
      }
    });
  } catch (error) { next(error); }
};
