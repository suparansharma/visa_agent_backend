const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '30d' });
};

// Login user
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(401).json({ error: 'Invalid email or password' });
  }
};

// Register user (Admin only)
const registerUser = async (req, res) => {
  const { name, email, password, role, salary } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ error: 'Already exists' });

  const user = await User.create({ name, email, password, role, salary });
  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      salary: user.salary,
      token: generateToken(user._id),
    });
  } else {
    res.status(400).json({ error: 'Invalid data' });
  }
};

module.exports = { loginUser, registerUser };
