const Appointment = require('../models/Appointment');

exports.getAppointments = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, startDate, endDate } = req.query;
    const filter = { businessId: req.user.businessId };
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    const total = await Appointment.countDocuments(filter);
    const appointments = await Appointment.find(filter)
      .populate('leadId', 'name phone email')
      .populate('assignedTo', 'name email')
      .sort({ date: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, data: appointments, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

exports.createAppointment = async (req, res, next) => {
  try {
    if (!req.body.customerName || !req.body.customerPhone || !req.body.date || !req.body.time) {
      return res.status(400).json({ success: false, message: 'Customer name, phone, date, and time are required' });
    }
    const appointment = await Appointment.create({ ...req.body, businessId: req.user.businessId });
    res.status(201).json({ success: true, data: appointment });
  } catch (error) { next(error); }
};

exports.updateAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, businessId: req.user.businessId },
      req.body, { new: true, runValidators: true }
    );
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, data: appointment });
  } catch (error) { next(error); }
};

exports.deleteAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findOneAndDelete({ _id: req.params.id, businessId: req.user.businessId });
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, message: 'Appointment deleted' });
  } catch (error) { next(error); }
};
