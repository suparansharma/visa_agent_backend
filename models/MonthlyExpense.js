const mongoose = require('mongoose');

const monthlyExpenseSchema = new mongoose.Schema({
  codeNo: { type: String, unique: true },
  monthYear: { type: String, required: true }, 
  category: { type: String, required: true }, 
  amount: { type: Number, required: true },
  paid: { type: Number, default: 0 },
  due: { type: Number, default: 0 },
  status: { type: String, enum: ['Unpaid', 'Partial', 'Paid'], default: 'Unpaid' },
  note: { type: String },
  datePaid: { type: Date },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

monthlyExpenseSchema.pre('save', function(next) {
  this.due = this.amount - this.paid;
  if (this.paid >= this.amount) {
    this.status = 'Paid';
  } else if (this.paid > 0) {
    this.status = 'Partial';
  } else {
    this.status = 'Unpaid';
  }
  next();
});

module.exports = mongoose.model('MonthlyExpense', monthlyExpenseSchema);
