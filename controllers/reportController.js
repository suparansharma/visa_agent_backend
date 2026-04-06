const Visa = require('../models/Visa');
const Passport = require('../models/Passport');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

const getProfitLoss = async (req, res) => {
  try {
    const visas = await Visa.find();
    const passports = await Passport.find();
    const transactions = await Transaction.find();
    const users = await User.find();

    // 1. Visas
    let visaPaid = 0, visaCost = 0, visaDue = 0, visaTotalBill = 0;
    visas.forEach(v => {
      visaPaid += v.paid || 0;
      visaCost += v.cost || 0;
      visaDue += v.due || 0;
      visaTotalBill += v.totalBill || 0;
    });

    // 2. Passports
    let ppPaid = 0, ppCost = 0, ppDue = 0, ppTotalBill = 0;
    passports.forEach(p => {
      ppPaid += p.paid || 0;
      ppCost += p.cost || 0;
      ppDue += p.due || 0;
      ppTotalBill += p.totalBill || 0;
    });

    // 3. Transactions (Excluding Visa/Passport directly to avoid double counting)
    let otherIncome = 0;
    let officeExpense = 0;
    let advanceGiven = 0;
    let advanceReturned = 0;

    transactions.forEach(t => {
      if (['Ticket Income', 'E-Arrival Income', 'Other Income'].includes(t.modelType)) {
        otherIncome += t.credit || 0;
      } else if (t.modelType === 'Office Expense') {
        officeExpense += t.debit || 0;
      } else if (t.modelType === 'Advance Given') {
        advanceGiven += t.debit || 0;
      } else if (t.modelType === 'Advance Returned') {
        advanceReturned += t.credit || 0;
      }
    });

    // 4. Employee Dues
    let employeeAdvances = 0;
    users.forEach(u => {
      employeeAdvances += u.advanceTaken || 0;
    });

    // Calculations
    const totalCashIn = visaPaid + ppPaid + otherIncome + advanceReturned;
    const totalCashOut = visaCost + ppCost + officeExpense + advanceGiven;
    const cashInHand = totalCashIn - totalCashOut;

    const totalIncome = visaPaid + ppPaid + otherIncome;
    const totalExpense = visaCost + ppCost + officeExpense;
    const realizedProfit = totalIncome - totalExpense;

    const totalExpectedSales = visaTotalBill + ppTotalBill + otherIncome;
    const expectedProfit = totalExpectedSales - totalExpense;

    const customerDues = visaDue + ppDue;

    res.json({
      cashInHand,
      realizedProfit,
      expectedProfit,
      customerDues,
      employeeAdvances,
      breakdown: {
        visaPaid, ppPaid, otherIncome,
        visaCost, ppCost, officeExpense,
        totalIncome, totalExpense
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getProfitLoss };
