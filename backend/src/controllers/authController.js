const Joi = require('joi');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { issueToken } = require('../middleware/auth');

const registerSchema = Joi.object({ name: Joi.string().trim().min(2).max(80).required(), email: Joi.string().email().max(254).required(), password: Joi.string().min(8).max(72).required() });
const loginSchema = Joi.object({ email: Joi.string().email().required(), password: Joi.string().required() });
const publicUser = (user) => ({ id: String(user._id), name: user.name, email: user.email, role: user.role });


async function register(req, res) {
  try {
    const { error, value } = registerSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        message: error.details[0].message
      });
    }

    const email = value.email.toLowerCase();

    // Check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(value.password, 12);

    // Create user
    const user = await User.create({
      name: value.name,
      email,
      passwordHash,
      role: "user"
    });

    return res.status(201).json({
      message: "Registration successful",
      token: issueToken(user),
      user: publicUser(user)
    });

  } catch (error) {
    console.error("Register error:", error);

    return res.status(500).json({
      message: "Registration failed"
    });
  }
}



async function login(req, res) {

  // 1. Validate request body
  const { error, value } = loginSchema.validate(req.body);

  if (error) {
    return res.status(400).json({
      error: 'Enter a valid email and password.'
    });
  }

  // 2. Find user by email
  const user = await User.findOne({
    email: value.email.toLowerCase()
  }).select('+passwordHash');

  // 3. Compare password
  if (
    !user ||
    !(await bcrypt.compare(value.password, user.passwordHash))
  ) {
    return res.status(401).json({
      error: 'Email or password is incorrect.'
    });
  }

  // 4. Generate JWT token
  return res.json({
    token: issueToken(user),
    user: publicUser(user)
  });
}


async function currentUser(req, res) { return res.json({ user: publicUser(req.user) }); }
module.exports = { register, login, currentUser };
