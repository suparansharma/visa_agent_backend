const express = require('express');
const router = express.Router();
const { getTransactions, getHistoryByCode, getAdvanceHistoryByUser, createTransaction, deleteTransaction } = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getTransactions).post(protect, createTransaction);
router.route('/history/:codeNo').get(protect, getHistoryByCode);
router.route('/advance/:userId').get(protect, getAdvanceHistoryByUser);
router.route('/:id').delete(protect, deleteTransaction);

module.exports = router;
