const mongoose = require('mongoose');

const passportSchema = new mongoose.Schema({
  codeNo: { type: String, required: true, unique: true },
  customerName: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  nid: { type: String },
  previousPassport: { type: String },
  reference: { type: String },
  note: { type: String },
  status: { 
    type: String, 
    enum: ['Processing', 'Token Done', 'Full Complete'], 
    default: 'Processing' 
  },
  serviceType: { type: String, default: 'Passport' },
  totalBill: { type: Number, required: true },
  paid: { type: Number, required: true },
  due: { type: Number },
  cost: { type: Number, required: true },
  profit: { type: Number },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

passportSchema.pre('save', function(next) {
  this.due = this.totalBill - this.paid;
  this.profit = this.totalBill - this.cost;
  next();
});

module.exports = mongoose.model('Passport', passportSchema);
