const Visa = require('../models/Visa');
const Passport = require('../models/Passport');
const Transaction = require('../models/Transaction');

const getDashboardStats = async (req, res) => {
  try {
    const totalVisas = await Visa.countDocuments();
    const totalPassports = await Passport.countDocuments();
    
    // Aggregate Transactions
    const transactions = await Transaction.aggregate([
      {
        $group: {
          _id: null,
          totalCredit: { $sum: "$credit" },
          totalDebit: { $sum: "$debit" }
        }
      }
    ]);

    const stats = {
      totalVisas,
      totalPassports,
      totalIncome: transactions[0]?.totalCredit || 0,
      totalExpense: transactions[0]?.totalDebit || 0,
      netBalance: (transactions[0]?.totalCredit || 0) - (transactions[0]?.totalDebit || 0)
    };

    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getDashboardStats };
