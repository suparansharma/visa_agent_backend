const mongoose = require('mongoose');

const visaSchema = new mongoose.Schema({
  codeNo: { type: String, required: true, unique: true },
  customerName: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  nid: { type: String },
  passportNumber: { type: String, required: true },
  visaType: { 
    type: String, 
    enum: ['Medical Visa', 'Entry Visa', 'Student Visa', 'Tourist Visa'],
    default: 'Tourist Visa'
  },
  reference: { type: String },
  note: { type: String },
  status: { 
    type: String, 
    enum: ['Processing', 'Token Done', 'Full Complete'], 
    default: 'Processing' 
  },
  serviceType: { type: String, default: 'Visa' },
  totalBill: { type: Number, required: true },
  paid: { type: Number, required: true },
  due: { type: Number },
  cost: { type: Number, required: true },
  profit: { type: Number },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

visaSchema.pre('save', function(next) {
  this.due = this.totalBill - this.paid;
  this.profit = this.totalBill - this.cost;
  next();
});

module.exports = mongoose.model('Visa', visaSchema);
