const MonthlyExpense = require('../models/MonthlyExpense');
const Transaction = require('../models/Transaction');

const getExpenses = async (req, res) => {
  try {
    const expenses = await MonthlyExpense.find().sort({ createdAt: -1 }).populate('employee', 'name email');
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createExpense = async (req, res) => {
  try {
    const { monthYear, category, amount, note } = req.body;
    const count = await MonthlyExpense.countDocuments();
    const codeNo = `ME-${(count + 1).toString().padStart(3, '0')}`;
    
    const expense = new MonthlyExpense({
      codeNo,
      monthYear,
      category,
      amount,
      note,
      employee: req.user._id
    });
    const saved = await expense.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const markAsPaid = async (req, res) => {
  try {
    const { amount, note } = req.body;
    let payAmount = Number(amount);
    
    const expense = await MonthlyExpense.findById(req.params.id);
    if (!expense) return res.status(404).json({ error: 'Expense not found' });
    if (expense.status === 'Paid') return res.status(400).json({ error: 'Already fully paid' });

    expense.paid += payAmount;
    expense.datePaid = Date.now();
    await expense.save();

    // Create transaction directly linking ME code
    const newTx = new Transaction({
      codeNo: expense.codeNo,
      modelType: 'Office Expense',
      credit: 0,
      debit: payAmount,
      note: `Fixed Expense Payment: ${expense.category} (${expense.monthYear})${note ? ' - ' + note : ''}`,
      employee: req.user._id
    });
    await newTx.save();

    res.json({ message: 'Payment recorded successfully', expense });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const updateExpense = async (req, res) => {
  try {
    const updated = await MonthlyExpense.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deleteExpense = async (req, res) => {
  try {
    await MonthlyExpense.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = { getExpenses, createExpense, markAsPaid, updateExpense, deleteExpense };
