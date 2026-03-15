const User = require('../models/User');
const Scholarship = require('../models/Scholarship');

// Initialize Twilio only if credentials exist
let twilioClient = null;
const initTwilio = () => {
  if (!twilioClient && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    try {
      const twilio = require('twilio');
      twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    } catch (e) {
      console.log('Twilio not installed — WhatsApp notifications disabled');
    }
  }
  return twilioClient;
};

// Send a single WhatsApp message
const sendWhatsApp = async (to, message) => {
  const client = initTwilio();
  if (!client) return false;
  if (!process.env.TWILIO_WHATSAPP_FROM) return false;

  try {
    await client.messages.create({
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`,
      to: `whatsapp:${to}`,
      body: message
    });
    return true;
  } catch (error) {
    console.error('WhatsApp send error:', error.message);
    return false;
  }
};

// @desc  Send WhatsApp deadline reminders (called by cron)
exports.sendWhatsAppReminders = async () => {
  try {
    const thirtyDays = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const upcoming = await Scholarship.find({
      deadline: { $gte: new Date(), $lte: thirtyDays },
      isActive: true
    });
    if (!upcoming.length) return;

    const users = await User.find({
      whatsappNotifications: true,
      whatsappNumber: { $exists: true, $ne: '' }
    });

    let sent = 0;
    for (const user of users) {
      const relevant = upcoming.filter(s => {
        if (user.profile.cgpa && s.eligibility.minCGPA > user.profile.cgpa) return false;
        return true;
      }).slice(0, 3); // max 3 per message

      if (!relevant.length) continue;

      const daysLeftList = relevant.map(s => {
        const d = Math.ceil((new Date(s.deadline) - new Date()) / (1000 * 60 * 60 * 24));
        return `• *${s.name}* — ${d} days left`;
      }).join('\n');

      const message = `🎓 *ScholarPak Reminder*\n\nHello ${user.name.split(' ')[0]}!\n\nUpcoming scholarship deadlines:\n${daysLeftList}\n\nVisit scholarpak.com to apply now!\n\n_Reply STOP to unsubscribe_`;

      const ok = await sendWhatsApp(user.whatsappNumber, message);
      if (ok) sent++;
    }
    console.log(`✅ WhatsApp reminders sent to ${sent} users`);
  } catch (error) {
    console.error('WhatsApp reminder error:', error);
  }
};

// @desc  Send immediate WhatsApp test
// @route POST /api/whatsapp/test
exports.testWhatsApp = async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ success: false, message: 'Phone number required' });

  const message = `🎓 *ScholarPak Test Message*\n\nHello! Your WhatsApp notifications are now active.\n\nYou will receive scholarship deadline reminders here.\n\nVisit scholarpak.com to explore scholarships!`;

  const ok = await sendWhatsApp(phone, message);
  if (ok) {
    res.json({ success: true, message: 'Test message sent!' });
  } else {
    res.status(500).json({ success: false, message: 'WhatsApp not configured. Add TWILIO credentials to .env' });
  }
};

// @desc  Update user WhatsApp number
// @route PUT /api/whatsapp/subscribe
exports.subscribeWhatsApp = async (req, res) => {
  try {
    const { phone, enabled } = req.body;
    const update = { whatsappNotifications: enabled };
    if (phone) update.whatsappNumber = phone.startsWith('+') ? phone : `+${phone}`;

    const user = await User.findByIdAndUpdate(req.user.id, update, { new: true });
    res.json({ success: true, data: { whatsappNumber: user.whatsappNumber, whatsappNotifications: user.whatsappNotifications } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
