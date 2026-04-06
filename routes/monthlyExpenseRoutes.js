const express = require('express');
const router = express.Router();
const { getExpenses, createExpense, markAsPaid, updateExpense, deleteExpense } = require('../controllers/monthlyExpenseController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getExpenses).post(protect, createExpense);
router.route('/:id').put(protect, updateExpense).delete(protect, deleteExpense);
router.route('/:id/pay').put(protect, markAsPaid);

module.exports = router;
