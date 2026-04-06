const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const { loginUser, registerUser } = require('./controllers/authController');
const { getVisas, createVisa, updateVisa, deleteVisa } = require('./controllers/visaController');
const { getPassports, createPassport, updatePassport, deletePassport } = require('./controllers/passportController');
const transactionRoutes = require('./routes/transactionRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const monthlyExpenseRoutes = require('./routes/monthlyExpenseRoutes');
const reportRoutes = require('./routes/reportRoutes');
const { protect, admin } = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/visa-processing';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected');
    // Seed an admin user if not exists
    const User = require('./models/User');
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      await User.create({
        name: 'Super Admin',
        email: 'admin@visa.com',
        password: 'adminpassword',
        role: 'admin',
      });
      console.log('Admin user created');
    }
  })
  .catch(err => console.log(err));

// Routes
app.post('/api/auth/login', loginUser);
app.post('/api/auth/register', protect, admin, registerUser); // Only admin can register others

app.get('/api/visas', protect, getVisas);
app.post('/api/visas', protect, createVisa);
app.put('/api/visas/:id', protect, updateVisa);
app.delete('/api/visas/:id', protect, deleteVisa);

app.get('/api/passports', protect, getPassports);
app.post('/api/passports', protect, createPassport);
app.put('/api/passports/:id', protect, updatePassport);
app.delete('/api/passports/:id', protect, deletePassport);

app.use('/api/transactions', transactionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/monthly-expenses', monthlyExpenseRoutes);
app.use('/api/reports', reportRoutes);

// Admin-only User/Employee Management
app.get('/api/users', protect, admin, async (req, res) => {
  const User = require('./models/User');
  const users = await User.find().select('-password');
  res.json(users);
});

app.put('/api/users/:id', protect, admin, async (req, res) => {
  const User = require('./models/User');
  const bcrypt = require('bcryptjs');
  const { name, email, role, salary, password } = req.body;
  try {
    const updateData = { name, email, role, salary };
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }
    const updatedUser = await User.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/users/:id', protect, admin, async (req, res) => {
  const User = require('./models/User');
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Modular Server running on port ${PORT}`);
});
