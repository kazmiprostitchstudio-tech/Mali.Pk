import 'dotenv/config';
import http from 'node:http';
import mongoose from 'mongoose';
import User from './backend/models/User.js';
import bcrypt from 'bcryptjs';

async function testLogin() {
  console.log('Testing admin login...');

  // Connect to MongoDB
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ MongoDB connected');
  } catch (err) {
    console.log('✗ MongoDB connection failed:', err.message);
    return;
  }

  // Check if admin user exists
  const adminEmail = 'mhassankazmi51214@gmail.com';
  const adminPassword = 'Admin@12345678';

  let user = await User.findOne({ email: adminEmail });
  console.log('Admin user exists:', !!user);

  if (user) {
    console.log('  Role:', user.role);
    console.log('  IsActive:', user.isActive);
    console.log('  Provider:', user.provider);
  } else {
    console.log('Creating admin user...');
    user = new User({
      fullName: 'Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      isActive: true,
      provider: {
        applicationStatus: 'approved'
      }
    });
    await user.save();
    console.log('✓ Admin user created');
  }

  // Test password comparison
  const userWithPass = await User.findOne({ email: adminEmail }).select('+password');
  const passwordMatch = await userWithPass.comparePassword(adminPassword);
  console.log('Password match:', passwordMatch);

  // Test isAllowedAdmin logic
  const isAllowedAdmin = (user) => {
    const allowedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    return Boolean(
      allowedEmail &&
      user?.role === 'admin' &&
      user.email?.trim().toLowerCase() === allowedEmail
    );
  };
  console.log('Is allowed admin:', isAllowedAdmin(userWithPass));

  // Test provider check
  console.log('Provider applicationStatus:', userWithPass.provider?.applicationStatus);

  // Simulate the login HTTP request
  const loginData = JSON.stringify({
    email: adminEmail,
    password: adminPassword,
    rememberMe: true
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/v1/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(loginData),
      'Origin': 'http://localhost:4000'
    }
  };

  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
      console.log('\n--- HTTP Response ---');
      console.log('Status Code:', res.statusCode);
      console.log('Headers:', res.headers);
      try {
        const parsed = JSON.parse(data);
        console.log('Response Body:', JSON.stringify(parsed, null, 2));
        if (res.statusCode === 200) {
          console.log('\n✓ LOGIN SUCCESSFUL');
        } else {
          console.log('\n✗ LOGIN FAILED');
        }
      } catch (e) {
        console.log('Raw response:', data);
      }
      mongoose.disconnect();
    });
  });

  req.on('error', (err) => {
    console.log('Request error:', err.message);
    console.log('Make sure backend is running on port 5000');
    mongoose.disconnect();
  });

  req.write(loginData);
  req.end();
}

testLogin();
