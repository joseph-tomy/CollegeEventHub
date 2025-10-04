const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// Register route (supports username + optional email)
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "username and password are required" });
    }

    // check if user already exists by username or email and give specific feedback
    const usernameExists = await User.findOne({ username });
    if (usernameExists) {
      return res.status(400).json({ error: 'Username already taken' });
    }
    let emailExists = null;
    if (email) {
      emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ error: 'Email already registered' });
      }
    }

  // validate role if provided
  const allowedRoles = ['student','admin','coordinator'];
  const roleToSet = allowedRoles.includes(req.body.role) ? req.body.role : 'student';

  // hash password
  const hashedPassword = await bcrypt.hash(password, 10);

    // save user
    const newUser = new User({ username, email, password: hashedPassword, role: roleToSet });
    try {
      await newUser.save();
      res.json({ message: "User registered successfully" });
    } catch (err) {
      // handle duplicate key errors more gracefully
      if (err.code === 11000) {
        const dupKey = Object.keys(err.keyValue || {})[0];
        return res.status(400).json({ error: dupKey ? `${dupKey} already exists` : 'Duplicate value' });
      }
      throw err;
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login route (username or email)
router.post("/login", async (req, res) => {
  try {
    const { identifier, password } = req.body; // identifier = username or email

    if (!identifier || !password) {
      return res.status(400).json({ error: "identifier and password are required" });
    }

    // find user by username or email
    const user = await User.findOne({ $or: [{ username: identifier }, { email: identifier }] });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    // check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    // create token using env secret
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(500).json({ error: "Server misconfiguration" });

  const token = jwt.sign({ id: user._id, username: user.username, role: user.role }, secret, { expiresIn: "1h" });

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

// Return current user profile
router.get('/me', require('../middleware/auth'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List users (admin only) - useful for local inspection
router.get('/users', require('../middleware/auth'), async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a user by id (admin only) - use carefully
router.delete('/users/:id', require('../middleware/auth'), async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const removed = await User.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

