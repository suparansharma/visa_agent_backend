const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fullName: { type: String, required: true },
  staffId: { type: String, required: true, unique: true },
  salary: { type: Number, default: 0 },
  joinDate: { type: Date, default: Date.now },
  contactNo: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);
