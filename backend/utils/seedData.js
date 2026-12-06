import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import User from '../models/User.js';

await connectDatabase();

const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.length < 12) {
  await mongoose.disconnect();
  throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters in backend/.env.');
}

const existing = await User.findOne({ email });
if (existing) {
  if (existing.role !== 'admin') {
    await mongoose.disconnect();
    throw new Error('ADMIN_EMAIL already belongs to a non-admin account.');
  }
  console.log('Admin account already exists; no changes made.');
} else {
  await User.create({ fullName: 'Malli.pk Administrator', email, password, role: 'admin' });
  console.log('Admin account created.');
}
await mongoose.disconnect();
