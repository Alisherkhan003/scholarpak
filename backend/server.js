const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const cron = require('node-cron');

dotenv.config();
const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? [process.env.FRONTEND_URL || 'https://your-domain.com']
    : ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api/', limiter);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/scholarships', require('./routes/scholarshipRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/alerts', require('./routes/alertRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/whatsapp', require('./routes/whatsappRoutes'));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'ScholarPak API v2 is running!', timestamp: new Date() });
});

app.use('*', (req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal Server Error' });
});

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship_finder')
  .then(() => {
    console.log('✅ MongoDB Connected');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 ScholarPak API running on port ${PORT}`));
  })
  .catch(err => { console.error('❌ MongoDB error:', err); process.exit(1); });

// Daily cron at 9 AM
cron.schedule('0 9 * * *', async () => {
  console.log('⏰ Running daily reminders...');
  const { sendDeadlineReminders } = require('./controllers/notificationController');
  const { sendWhatsAppReminders } = require('./controllers/whatsappController');
  await Promise.all([sendDeadlineReminders(), sendWhatsAppReminders()]);
});

module.exports = app;
