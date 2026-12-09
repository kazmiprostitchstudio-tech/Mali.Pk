import 'dotenv/config';
import http from 'node:http';
import mongoose from 'mongoose';
import User from './models/User.js'; // relative to backend folder
import bcrypt from 'bcryptjs';

// Setup environment for testing
process.env.MONGO_URI = 'mongodb+srv://kazmiprostitchstudio_db_user:ZFuXCMFYtBcJHNB1@cluster0.7m3ktvo.mongodb.net/malipk?retryWrites=true&w=majority';
process.env.ADMIN_EMAIL = 'mhassankazmi51214@gmail.com';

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

  let user = await User.findOne({ email: adminEmail }).select('+password');
  console.log('Admin user exists:', !!user);

  if (user) {
    console.log('  Role:', user.role);
    console.log('  IsActive:', user.isActive);
    console.log('  Provider:', user.provider);

    // Test password
    const match = await user.comparePassword(adminPassword);
    console.log('  Password match:', match);
  } else {
    console.log('Admin user not found, please ensure it is seeded');
  }

  // Run a manual login request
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
      try {
        console.log('Response Body:', JSON.parse(data));
      } catch (e) {
        console.log('Raw:', data);
      }
      mongoose.disconnect();
    });
  });

  req.on('error', (err) => {
    console.log('Request error:', err.message);
    mongoose.disconnect();
  });

  req.write(loginData);
  req.end();
}

testLogin();
