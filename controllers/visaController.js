const Visa = require('../models/Visa');

const getVisas = async (req, res) => {
  try {
    const visas = await Visa.find().sort({ createdAt: -1 }).populate('employee', 'name email');
    res.json(visas);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createVisa = async (req, res) => {
  try {
    const count = await Visa.countDocuments();
    const codeNo = `V-${(count + 1).toString().padStart(3, '0')}`;
    const newVisa = new Visa({ ...req.body, codeNo, employee: req.user._id });
    const savedVisa = await newVisa.save();
    res.status(201).json(savedVisa);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const updateVisa = async (req, res) => {
  try {
    const updated = await Visa.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deleteVisa = async (req, res) => {
  try {
    await Visa.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = { getVisas, createVisa, updateVisa, deleteVisa };
