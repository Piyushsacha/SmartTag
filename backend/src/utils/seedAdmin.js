import dotenv from 'dotenv';
import User from '../models/User.js';
import connectDB from '../config/db.js';

dotenv.config();

const seedAdmin = async () => {
  await connectDB();

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@smarttag.app';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

  const existing = await User.findOne({ email: adminEmail });
  if (existing) {
    console.log('Admin user already exists');
    process.exit(0);
  }

  await User.create({
    name: 'SmartTag Admin',
    email: adminEmail,
    password: adminPassword,
    role: 'admin',
    isEmailVerified: true,
  });

  console.log(`Admin created: ${adminEmail}`);
  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});
