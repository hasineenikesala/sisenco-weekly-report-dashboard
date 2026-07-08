const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { registerSchema, loginSchema } = require('../validators/schemas');

const register = async (req, res, next) => {
  try {
    const validatedData = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const role = await prisma.role.findUnique({
      where: { id: validatedData.role_id },
    });

    if (!role) {
      return res.status(400).json({ error: 'Invalid Role ID selected' });
    }

    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    const newUser = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password_hash: hashedPassword,
        role_id: validatedData.role_id,
      },
      include: { role: true },
    });

    const secretKey = process.env.JWT_SECRET && process.env.JWT_SECRET.trim() !== ''
      ? process.env.JWT_SECRET
      : 'weekly-report-jwt-secret-token-key-2026';

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role.name },
      secretKey,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role.name,
      },
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    console.log('[authController.login] Attempting login for email:', req.body?.email);
    const validatedData = loginSchema.parse(req.body);

    // Verify query parameters match Prisma schema perfectly
    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
      include: { role: true },
    });

    if (!user) {
      console.warn(`[authController.login] User not found: ${validatedData.email}`);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(validatedData.password, user.password_hash);
    if (!isMatch) {
      console.warn(`[authController.login] Password mismatch for user: ${validatedData.email}`);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Safely check and fallback for JWT_SECRET
    const secretKey = process.env.JWT_SECRET && process.env.JWT_SECRET.trim() !== ''
      ? process.env.JWT_SECRET
      : 'weekly-report-jwt-secret-token-key-2026';

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role.name },
      secretKey,
      { expiresIn: '7d' }
    );

    console.log(`[authController.login] Login successful for user: ${user.email} (Role: ${user.role.name})`);
    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role.name,
      },
    });
  } catch (error) {
    console.error("DETAILED_LOGIN_CRASH:", error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    return res.status(500).json({ error: error.message });
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { role: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role.name,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getRoles = async (req, res, next) => {
  try {
    const roles = await prisma.role.findMany();
    res.json(roles);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  getRoles,
};
