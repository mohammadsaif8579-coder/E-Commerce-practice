import 'dotenv/config';
import bcrypt from 'bcrypt';
import cors from 'cors';
import express from 'express';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from './models/User.js';

const PORT = Number(process.env.PORT) || 3000;

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function isValidEmail(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function safeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '10kb' }));

  app.get('/', (req, res) => {
    res.send('Hello, World!');
  });

  app.post('/signup', async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (!name || name.length > 100) {
      return res.status(400).json({ message: 'Name is required and must be 100 characters or fewer.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }
    if (
      typeof password !== 'string' ||
      password.length < 8 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters and no more than 72 bytes.',
      });
    }

    try {
      if (await User.exists({ email })) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const user = await User.create({ name, email, password: passwordHash });
      return res.status(201).json({
        message: 'Account created successfully.',
        user: safeUser(user),
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }
      console.error('Unable to create user account:', error);
      return res.status(500).json({ message: 'Unable to create the account right now.' });
    }
  });

  app.post('/login', async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;
    if (!isValidEmail(email) || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Enter a valid email address and password.' });
    }

    try {
      const user = await User.findOne({ email }).select('+password');
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const token = jwt.sign(
        { sub: user._id.toString(), email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '1h' },
      );
      return res.json({
        message: 'Login successful.',
        token,
        user: safeUser(user),
      });
    } catch (error) {
      console.error('Unable to log in user:', error);
      return res.status(500).json({ message: 'Unable to log in right now.' });
    }
  });

  return app;
}

export async function startServer() {
  const mongoUri = process.env.MONGODB_URI;
  const jwtSecret = process.env.JWT_SECRET;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is required.');
  }
  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 characters.');
  }

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error);
  });
  mongoose.connection.on('disconnected', () => {
    console.error('MongoDB disconnected.');
  });

  const server = createApp().listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
  return server;
}

const isMainModule =
  process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  startServer().catch((error) => {
    console.error('Unable to start the server:', error);
    process.exitCode = 1;
  });
}
