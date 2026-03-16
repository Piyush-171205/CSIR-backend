// ── debugLogin.js ─────────────────────────────────────────────────────────────
// Run this to diagnose the 401:
//   node debugLogin.js
//
// It bypasses Express/rate-limiter/validation and hits MongoDB directly.
// DELETE this file after the issue is resolved.
// ─────────────────────────────────────────────────────────────────────────────

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const TEST_USERNAME = 'Admin@123';   // ← exactly what you send in the login form
const TEST_PASSWORD = 'Admin@1234';  // ← exactly what you send in the login form

const debug = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected to MongoDB\n');

  // Step 1 — does the user exist at all?
  const user = await User.findOne({ username: TEST_USERNAME });
  if (!user) {
    console.log('❌ PROBLEM: No user found with username:', TEST_USERNAME);
    console.log('   → Run: node seed.js');
    process.exit(1);
  }
  console.log('✅ User found:', {
    _id:      user._id,
    username: user.username,
    userType: user.userType,
    status:   user.status,
  });

  // Step 2 — is the stored password a valid bcrypt hash?
  const isBcrypt = user.password?.startsWith('$2');
  console.log('\nPassword field starts with $2 (bcrypt)?', isBcrypt ? '✅ YES' : '❌ NO — stored as plain text!');
  console.log('Password value (first 20 chars):', user.password?.substring(0, 20));

  // Step 3 — does comparePassword return true?
  const match = await user.comparePassword(TEST_PASSWORD);
  console.log('\ncomparePassword result:', match ? '✅ MATCH' : '❌ NO MATCH');

  if (!isBcrypt) {
    console.log('\n→ FIX: The password was saved as plain text (pre-save hook did not run).');
    console.log('  This usually means User.create() was called on an already-existing doc,');
    console.log('  or the schema was imported before the hook was registered.');
    console.log('  Solution: Drop the user in MongoDB and re-run node seed.js\n');
  } else if (!match) {
    console.log('\n→ FIX: Hash exists but password does not match.');
    console.log('  The password was hashed with a different value than', TEST_PASSWORD);
    console.log('  Solution: Drop the user in MongoDB and re-run node seed.js\n');
  } else {
    console.log('\n✅ Login logic is fine. The 401 must be coming from somewhere else.');
    console.log('  Check: is the request body actually reaching the controller?');
    console.log('  Add console.log(req.body) at the top of the login controller.\n');
  }

  // Step 4 — check status
  if (user.status !== 'active') {
    console.log('❌ PROBLEM: user.status is', user.status, '— must be "active" to login');
  }

  process.exit(0);
};

debug().catch((err) => {
  console.error('Script error:', err.message);
  process.exit(1);
});