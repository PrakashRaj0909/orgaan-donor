const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/organdonor';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// Donor Schema
const donorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  bloodGroup: { type: String, required: true },
  location: { type: String, required: true },
  organToDonate: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Receiver Schema
const receiverSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  bloodGroup: { type: String, required: true },
  location: { type: String, required: true },
  organNeeded: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Donor = mongoose.model('Donor', donorSchema);
const Receiver = mongoose.model('Receiver', receiverSchema);

// ==================== DONOR ROUTES ====================

// Register Donor
app.post('/api/donors/register', async (req, res) => {
  try {
    const { name, age, bloodGroup, location, organToDonate, phone, email, password } = req.body;

    // Check if donor already exists
    const existingDonor = await Donor.findOne({ email });
    if (existingDonor) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new donor
    const donor = new Donor({
      name,
      age,
      bloodGroup,
      location,
      organToDonate,
      phone,
      email,
      password: hashedPassword
    });

    await donor.save();
    res.status(201).json({ success: true, message: 'Registration successful!' });
  } catch (error) {
    console.error('Error registering donor:', error);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// Login Donor
app.post('/api/donors/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find donor
    const donor = await Donor.findOne({ email });
    if (!donor) {
      return res.status(404).json({ success: false, message: 'User not found. Please register first.' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, donor.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect password.' });
    }

    // Return donor data (without password)
    const { password: _, ...donorData } = donor.toObject();
    res.json({ success: true, message: 'Login successful!', user: donorData });
  } catch (error) {
    console.error('Error logging in donor:', error);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// Get all donors
app.get('/api/donors', async (req, res) => {
  try {
    const donors = await Donor.find().select('-password');
    res.json({ success: true, donors });
  } catch (error) {
    console.error('Error fetching donors:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ==================== RECEIVER ROUTES ====================

// Register Receiver
app.post('/api/receivers/register', async (req, res) => {
  try {
    const { name, age, bloodGroup, location, organNeeded, phone, email, password } = req.body;

    // Check if receiver already exists
    const existingReceiver = await Receiver.findOne({ email });
    if (existingReceiver) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new receiver
    const receiver = new Receiver({
      name,
      age,
      bloodGroup,
      location,
      organNeeded,
      phone,
      email,
      password: hashedPassword
    });

    await receiver.save();
    res.status(201).json({ success: true, message: 'Registration successful!' });
  } catch (error) {
    console.error('Error registering receiver:', error);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// Login Receiver
app.post('/api/receivers/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find receiver
    const receiver = await Receiver.findOne({ email });
    if (!receiver) {
      return res.status(404).json({ success: false, message: 'User not found. Please register first.' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, receiver.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect password.' });
    }

    // Return receiver data (without password)
    const { password: _, ...receiverData } = receiver.toObject();
    res.json({ success: true, message: 'Login successful!', user: receiverData });
  } catch (error) {
    console.error('Error logging in receiver:', error);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// Get all receivers
app.get('/api/receivers', async (req, res) => {
  try {
    const receivers = await Receiver.find().select('-password');
    res.json({ success: true, receivers });
  } catch (error) {
    console.error('Error fetching receivers:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ==================== GENERAL ROUTES ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Organ Donor API is running!' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API Endpoints:`);
  console.log(`   - POST /api/donors/register`);
  console.log(`   - POST /api/donors/login`);
  console.log(`   - GET  /api/donors`);
  console.log(`   - POST /api/receivers/register`);
  console.log(`   - POST /api/receivers/login`);
  console.log(`   - GET  /api/receivers`);
});
