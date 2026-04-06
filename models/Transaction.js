const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  codeNo: { type: String, required: true },
  modelType: { type: String, required: true },
  debit: { type: Number, default: 0 },
  credit: { type: Number, default: 0 },
  note: { type: String, required: true },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  relatedUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
