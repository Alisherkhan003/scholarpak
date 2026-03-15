/**
 * Make a user admin
 * Usage: node make-admin.js your@email.com
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');

const email = process.argv[2];
if (!email) {
  console.log('Usage: node make-admin.js your@email.com');
  process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scholarship_finder')
  .then(async () => {
    const user = await User.findOneAndUpdate(
      { email },
      { role: 'admin' },
      { new: true }
    );
    if (!user) {
      console.log(`❌ No user found with email: ${email}`);
      console.log('Register first at http://localhost:3000/register, then run this script.');
    } else {
      console.log(`✅ ${user.name} (${user.email}) is now an Admin!`);
      console.log('Login and go to http://localhost:3000/admin');
    }
    process.exit(0);
  })
  .catch(err => { console.error(err); process.exit(1); });
