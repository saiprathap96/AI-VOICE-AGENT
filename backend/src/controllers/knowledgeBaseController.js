const KnowledgeBase = require('../models/KnowledgeBase');

exports.getItems = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = { businessId: req.user.businessId };
    if (category && category !== 'all') filter.category = category;
    if (search) filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
    ];
    const items = await KnowledgeBase.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: items });
  } catch (error) { next(error); }
};

exports.createItem = async (req, res, next) => {
  try {
    if (!req.body.title || !req.body.content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }
    const item = await KnowledgeBase.create({ ...req.body, businessId: req.user.businessId, createdBy: req.user._id });
    res.status(201).json({ success: true, data: item });
  } catch (error) { next(error); }
};

exports.updateItem = async (req, res, next) => {
  try {
    const item = await KnowledgeBase.findOneAndUpdate(
      { _id: req.params.id, businessId: req.user.businessId },
      req.body, { new: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
};

exports.deleteItem = async (req, res, next) => {
  try {
    await KnowledgeBase.findOneAndDelete({ _id: req.params.id, businessId: req.user.businessId });
    res.json({ success: true, message: 'Item deleted' });
  } catch (error) { next(error); }
};
