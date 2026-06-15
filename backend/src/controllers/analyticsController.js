const Call = require('../models/Call');
const Lead = require('../models/Lead');
const Appointment = require('../models/Appointment');
const mongoose = require('mongoose');

exports.getAnalytics = async (req, res, next) => {
  try {
    const { period = '30' } = req.query;
    const businessId = req.user.businessId;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [totalCalls, successfulCalls, missedCalls, totalLeads, appointments] = await Promise.all([
      Call.countDocuments({ businessId }),
      Call.countDocuments({ businessId, status: 'completed' }),
      Call.countDocuments({ businessId, status: { $in: ['missed', 'failed'] } }),
      Lead.countDocuments({ businessId }),
      Appointment.countDocuments({ businessId }),
    ]);

    const durationAgg = await Call.aggregate([
      { $match: { businessId: new mongoose.Types.ObjectId(businessId), status: 'completed' } },
      { $group: { _id: null, totalDuration: { $sum: '$duration' }, avgDuration: { $avg: '$duration' } } }
    ]);
    const durationStats = durationAgg[0] || { totalDuration: 0, avgDuration: 0 };

    const sentimentAgg = await Call.aggregate([
      { $match: { businessId: new mongoose.Types.ObjectId(businessId) } },
      { $group: { _id: '$sentiment', count: { $sum: 1 } } }
    ]);
    const sentimentBreakdown = { happy: 0, angry: 0, interested: 0, neutral: 0, confused: 0 };
    sentimentAgg.forEach(s => { if (s._id) sentimentBreakdown[s._id] = s.count; });

    const languageAgg = await Call.aggregate([
      { $match: { businessId: new mongoose.Types.ObjectId(businessId) } },
      { $group: { _id: '$language', count: { $sum: 1 } } }
    ]);
    const languageBreakdown = {};
    languageAgg.forEach(l => { if (l._id) languageBreakdown[l._id] = l.count; });

    const callsPerDay = await Call.aggregate([
      { $match: { businessId: new mongoose.Types.ObjectId(businessId), createdAt: { $gte: startDate } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
        successful: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
        missed: { $sum: { $cond: [{ $in: ['$status', ['missed', 'failed']] }, 1, 0] } }
      }},
      { $sort: { _id: 1 } }
    ]);

    const outcomeAgg = await Call.aggregate([
      { $match: { businessId: new mongoose.Types.ObjectId(businessId) } },
      { $group: { _id: '$outcome', count: { $sum: 1 } } }
    ]);
    const outcomeBreakdown = {};
    outcomeAgg.forEach(o => { if (o._id) outcomeBreakdown[o._id] = o.count; });

    const leadStatusAgg = await Lead.aggregate([
      { $match: { businessId: new mongoose.Types.ObjectId(businessId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const leadStatusBreakdown = {};
    leadStatusAgg.forEach(l => { if (l._id) leadStatusBreakdown[l._id] = l.count; });

    const conversionRate = totalCalls > 0 ? parseFloat(((totalLeads / totalCalls) * 100).toFixed(1)) : 0;

    res.json({
      success: true,
      data: {
        overview: {
          totalCalls, successfulCalls, missedCalls, totalLeads, appointments,
          totalMinutes: Math.floor(durationStats.totalDuration / 60),
          avgCallDuration: Math.floor(durationStats.avgDuration || 0),
          conversionRate,
          estimatedCost: parseFloat(((durationStats.totalDuration / 60) * 0.02).toFixed(2)),
        },
        callsPerDay,
        sentimentBreakdown,
        languageBreakdown,
        outcomeBreakdown,
        leadStatusBreakdown,
      },
    });
  } catch (error) { next(error); }
};
