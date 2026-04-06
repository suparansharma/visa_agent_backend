const express = require('express');
const router = express.Router();
const { getProfitLoss } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.route('/profit-loss').get(protect, getProfitLoss);

module.exports = router;
