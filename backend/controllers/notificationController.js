const User = require('../models/User');
const Scholarship = require('../models/Scholarship');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

exports.sendDeadlineReminders = async () => {
  try {
    const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const upcomingScholarships = await Scholarship.find({
      deadline: { $gte: new Date(), $lte: thirtyDaysFromNow },
      isActive: true
    });

    if (upcomingScholarships.length === 0) return;

    const users = await User.find({ emailNotifications: true, email: { $exists: true } });

    for (const user of users) {
      const relevantScholarships = upcomingScholarships.filter(s => {
        if (user.savedScholarships.includes(s._id)) return true;
        if (user.profile.cgpa && s.eligibility.minCGPA > user.profile.cgpa) return false;
        return true;
      });

      if (relevantScholarships.length === 0) continue;

      const urgentCount = relevantScholarships.filter(s =>
        new Date(s.deadline) <= sevenDaysFromNow
      ).length;

      try {
        await transporter.sendMail({
          from: `"ScholarPak" <${process.env.EMAIL_USER}>`,
          to: user.email,
          subject: urgentCount > 0
            ? `⚠️ ${urgentCount} Scholarship Deadline(s) in 7 Days!`
            : `📅 ${relevantScholarships.length} Scholarship Deadline Reminders`,
          html: generateReminderEmail(user.name, relevantScholarships)
        });
      } catch (emailError) {
        console.error(`Failed to send email to ${user.email}:`, emailError.message);
      }
    }

    console.log(`✅ Sent reminders to ${users.length} users`);
  } catch (error) {
    console.error('Deadline reminder error:', error);
  }
};

const generateReminderEmail = (name, scholarships) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #1a1a2e, #16213e); padding: 30px; border-radius: 12px; text-align: center;">
    <h1 style="color: #f0c040; margin: 0;">ScholarPak 🎓</h1>
    <p style="color: #a0a0b0; margin-top: 8px;">Scholarship Deadline Reminders</p>
  </div>
  <div style="padding: 20px 0;">
    <p style="color: #333; font-size: 16px;">Dear <strong>${name}</strong>,</p>
    <p style="color: #555;">Here are upcoming scholarship deadlines you should know about:</p>
    ${scholarships.map(s => {
      const daysLeft = Math.ceil((new Date(s.deadline) - new Date()) / (1000 * 60 * 60 * 24));
      const isUrgent = daysLeft <= 7;
      return `
        <div style="border: 1px solid ${isUrgent ? '#ff6b6b' : '#e0e0e0'}; border-radius: 8px; padding: 16px; margin: 12px 0; background: ${isUrgent ? '#fff5f5' : '#fafafa'};">
          <h3 style="margin: 0 0 8px; color: #1a1a2e;">${s.name}</h3>
          <p style="margin: 4px 0; color: #666;">Provider: ${s.provider}</p>
          <p style="margin: 4px 0; color: ${isUrgent ? '#ff4444' : '#333'}; font-weight: bold;">
            ${isUrgent ? '⚠️' : '📅'} Deadline: ${new Date(s.deadline).toLocaleDateString('en-PK')} (${daysLeft} days left)
          </p>
          <a href="${s.applicationUrl}" style="display: inline-block; margin-top: 10px; padding: 8px 16px; background: #f0c040; color: #1a1a2e; text-decoration: none; border-radius: 6px; font-weight: bold;">Apply Now</a>
        </div>
      `;
    }).join('')}
  </div>
  <p style="color: #999; font-size: 12px; text-align: center;">© 2025 ScholarPak — Pakistan's Scholarship Finder</p>
</body>
</html>
`;
