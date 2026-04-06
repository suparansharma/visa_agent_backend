const Passport = require('../models/Passport');

const getPassports = async (req, res) => {
  try {
    const passports = await Passport.find().sort({ createdAt: -1 }).populate('employee', 'name email');
    res.json(passports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createPassport = async (req, res) => {
  try {
    const count = await Passport.countDocuments();
    const codeNo = `P-${(count + 1).toString().padStart(3, '0')}`;
    const newPassport = new Passport({ ...req.body, codeNo, employee: req.user._id });
    const savedPassport = await newPassport.save();
    res.status(201).json(savedPassport);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const updatePassport = async (req, res) => {
  try {
    const updated = await Passport.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deletePassport = async (req, res) => {
  try {
    await Passport.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = { getPassports, createPassport, updatePassport, deletePassport };
