import crypto from 'crypto';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

async function seedUser() {
  const [, , argName, argEmail, argPassword, argRole] = process.argv;

  const name = argName || process.env.SEED_USER_NAME;
  const email = argEmail || process.env.SEED_USER_EMAIL;
  const password = argPassword || process.env.SEED_USER_PASSWORD;
  const role = argRole || process.env.SEED_USER_ROLE || 'user';

  if (!name || !email || !password) {
    console.error(
      'Missing user details. Pass via CLI args or .env:\n' +
        '  node seedUsers.js "<name>" "<email>" "<password>" [role]\n' +
        '  or set SEED_USER_NAME, SEED_USER_EMAIL, SEED_USER_PASSWORD in backend/.env'
    );
    process.exit(1);
  }

  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not defined in backend/.env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const passwordHash = hashPassword(password);

    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { name, email: email.toLowerCase(), passwordHash, role },
      { upsert: true, new: true, runValidators: true }
    );

    console.log(`Saved user to MongoDB: ${user.email} (${user.role})`);
    await mongoose.disconnect();
  } catch (err) {
    console.error('Failed to seed user:', err.message);
    process.exit(1);
  }
}

seedUser();
