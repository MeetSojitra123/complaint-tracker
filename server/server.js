const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const complaintRoutes = require('./routes/complaints');
const userRoutes = require('./routes/users');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
// Increase body size limits to support base64 images from the client
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ limit: '25mb', extended: true }));

// Connect to MongoDB (specify dbName when using Atlas URIs without database segment)
const mongoUri = process.env.MONGO_URI || 'mongodb+srv://23it124_db_user:gRmcrrTl89mTQygh@cluster0.owf74cj.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
const mongoDbName = process.env.MONGO_DB_NAME || 'smart-complaint-tracker';

mongoose.connect(mongoUri, { dbName: mongoDbName })
  .then(() => console.log(`MongoDB connected to ${mongoDbName}`))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/users', userRoutes);

// Health endpoint to verify server and DB connectivity
app.get('/api/health', async (req, res) => {
  try {
    const state = mongoose.connection.readyState; // 0=disconnected,1=connected,2=connecting,3=disconnecting
    res.json({ ok: true, dbState: state });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Debug endpoint: returns the active database name
app.get('/api/debug/db', (req, res) => {
  try {
    const dbName = mongoose.connection?.connection?.db?.databaseName || mongoose.connection?.db?.databaseName;
    res.json({ ok: true, dbName });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Basic route
app.get('/', (req, res) => {
  res.send('Smart Complaint Tracker API is running');
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});