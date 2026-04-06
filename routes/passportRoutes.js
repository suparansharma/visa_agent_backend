const express = require('express');
const router = express.Router();
const { getPassports, createPassport } = require('../controllers/passportController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getPassports).post(protect, createPassport);

module.exports = router;
