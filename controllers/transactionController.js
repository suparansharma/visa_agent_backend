const Transaction = require('../models/Transaction');
const Visa = require('../models/Visa');
const Passport = require('../models/Passport');
const User = require('../models/User');

const getTransactions = async (req, res) => {
  try {
    const trx = await Transaction.find().sort({ createdAt: -1 }).populate('employee', 'name email');
    res.json(trx);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getHistoryByCode = async (req, res) => {
  try {
    const trx = await Transaction.find({ codeNo: req.params.codeNo }).sort({ createdAt: -1 });
    res.json(trx);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getAdvanceHistoryByUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Fallback: match by relatedUser OR text note search for backward compat
    const trx = await Transaction.find({
      $and: [
        { modelType: { $in: ['Advance Given', 'Advance Returned'] } },
        { 
          $or: [
            { relatedUser: req.params.userId },
            { note: { $regex: user.name, $options: 'i' } }
          ]
        }
      ]
    }).sort({ createdAt: -1 });
    res.json(trx);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createTransaction = async (req, res) => {
  try {
    const { type, codeNo, amount, note, targetEmployee } = req.body;
    let newTransaction;

    if (type === 'Payment Receive' || type === 'Expense (Visa/Passport)') {
      const isVisa = codeNo.toUpperCase().startsWith('V-');
      const isPassport = codeNo.toUpperCase().startsWith('P-');
      
      if (!isVisa && !isPassport) {
        return res.status(400).json({ error: 'Code must start with V- or P-' });
      }

      const Model = isVisa ? Visa : Passport;
      const doc = await Model.findOne({ codeNo: codeNo.toUpperCase() });
      if (!doc) {
        return res.status(404).json({ error: 'Applicant record not found with this code!' });
      }

      if (type === 'Payment Receive') {
        doc.paid += Number(amount);
      } else {
        doc.cost += Number(amount);
      }
      
      await doc.save();

      // Create transaction
      newTransaction = new Transaction({
        codeNo: codeNo.toUpperCase(),
        modelType: isVisa ? 'Visa' : 'Passport',
        credit: type === 'Payment Receive' ? Number(amount) : 0,
        debit: type === 'Expense (Visa/Passport)' ? Number(amount) : 0,
        note,
        employee: req.user._id
      });
    } else if (type === 'Advance Given' || type === 'Advance Returned') {
      if (!targetEmployee) return res.status(400).json({ error: 'Employee ID is required for advance transactions' });
      
      const emp = await User.findById(targetEmployee);
      if (!emp) return res.status(404).json({ error: 'Employee not found' });
      
      const isReturn = type === 'Advance Returned';
      
      if (isReturn) {
        emp.advanceTaken -= Number(amount);
      } else {
        emp.advanceTaken += Number(amount);
      }
      await emp.save();
      
      const count = await Transaction.countDocuments({ modelType: type });
      const generatedCode = `ADV-${(count + 1).toString().padStart(3, '0')}`;
      
      newTransaction = new Transaction({
        codeNo: generatedCode,
        modelType: type,
        credit: isReturn ? Number(amount) : 0,
        debit: !isReturn ? Number(amount) : 0,
        note: `Advance transaction for ${emp.name}. ${note ? note : ''}`,
        employee: req.user._id,
        relatedUser: targetEmployee
      });
    } else {
      let prefix = '';
      let isCredit = true;
      
      if (type === 'Ticket Income') { prefix = 'TKT-'; }
      else if (type === 'E-Arrival Income') { prefix = 'EAR-'; }
      else if (type === 'Other Income') { prefix = 'OTHR-'; }
      else if (type === 'Office Expense') { prefix = 'EXP-'; isCredit = false; }
      else { return res.status(400).json({ error: 'Invalid Entry Type' }); }

      const count = await Transaction.countDocuments({ modelType: type });
      const generatedCode = `${prefix}${(count + 1).toString().padStart(3, '0')}`;
      
      newTransaction = new Transaction({
        codeNo: generatedCode,
        modelType: type,
        credit: isCredit ? Number(amount) : 0,
        debit: !isCredit ? Number(amount) : 0,
        note,
        employee: req.user._id
      });
    }

    const saved = await newTransaction.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    await Transaction.findByIdAndDelete(req.params.id);
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = { getTransactions, getHistoryByCode, getAdvanceHistoryByUser, createTransaction, deleteTransaction };
