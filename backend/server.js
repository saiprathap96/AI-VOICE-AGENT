require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');

// Route imports
const authRoutes = require('./src/routes/auth');
const callRoutes = require('./src/routes/calls');
const leadRoutes = require('./src/routes/leads');
const appointmentRoutes = require('./src/routes/appointments');
const knowledgeBaseRoutes = require('./src/routes/knowledgeBase');
const analyticsRoutes = require('./src/routes/analytics');
const settingsRoutes = require('./src/routes/settings');
const usageRoutes = require('./src/routes/usage');
const webhookRoutes = require('./src/routes/webhooks');
const adminRoutes = require('./src/routes/admin');
const voiceRoutes = require('./src/routes/voice');

const app = express();

const seed = require('./src/utils/seed');

// Connect to DB
connectDB().then(async ({ isMemory }) => {
  if (isMemory) {
    console.log('🔄 Seeding in-memory database with demo data...');
    await seed(true);
  }
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/calls', callRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/knowledge-base', knowledgeBaseRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/usage', usageRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/voice', voiceRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Root endpoint for Render health checks and browser visits
app.get('/', (req, res) => {
  res.send('AI Voice Hub API is running! 🚀');
});

// Global error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 AI Voice Hub API running on port ${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
});
