// ── seed.js ───────────────────────────────────────────────────────────────────
// Run once to create the admin account:
//   node seed.js
//
// Make sure your .env has MONGO_URI set before running.
// ─────────────────────────────────────────────────────────────────────────────

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Prevent duplicate seed
    const existing = await User.findOne({ userType: 'admin' });
    if (existing) {
      console.log('⚠️  Admin already exists:', existing.username);
      process.exit(0);
    }

    // All fields marked required: true in User schema must be present
    // so Mongoose validation passes and the pre-save bcrypt hook fires.
    const admin = await User.create({
      firstName:        'Super',
      lastName:         'Admin',
      dob:              new Date('1990-01-01'),
      gender:           'male',
      email:            'admin@csir.gov.in',
      mobile:           '9000000000',
      address1:         'CSIR Admin Office',
      city:             'Mumbai',
      district:         'Mumbai',
      state:            'Maharashtra',
      pincode:          '400001',
      identityType:     'aadhaar',
      idNumber:         'ADMIN000000001',   // unique value — won't clash with citizens
      username:         'Admin@123',
      password:         'Admin@1234',       // pre-save hook hashes this
      userType:         'admin',
      status:           'active',
      securityQuestion: 'What is the name of your first pet?',
      securityAnswer:   'admin',
    });

    console.log('✅ Admin created successfully!');
    console.log('   Username :', admin.username);
    console.log('   Password : Admin@1234  ← change this after first login');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seedAdmin();