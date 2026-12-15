'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const { User } = require('../models');
const authenticateUser = require('../middleware/auth-user');

const router = express.Router();

// I'm setting up the route that handles requests related to users.

// GET /api/users - return the currently authenticated user (200)
router.get('/users', authenticateUser, async (req, res) => {

  // My authentication middleware already verified the login credentials
  // and attached the matching user to the request. I'm using that ID
  // to retrieve their information without exposing sensitive fields.
  const user = await User.findByPk(req.currentUser.id, {
    attributes: { exclude: ['password', 'createdAt', 'updatedAt'] },
  });

  // The user is authenticated, so I can return their account information.
  res.status(200).json(user);
});

// POST /api/users - create a new user (201)
router.post('/users', async (req, res) => {
  try {
    // I'm copying the submitted information so I can prepare it
    // before sending it to the database.
    const userData = { ...req.body };

    // Passwords should never be stored as plain text.
    // I'm hashing the password before saving the new user.
    // If it's missing or empty, I'll leave it alone so Sequelize
    // can catch the validation error.
    if (userData.password) {
      userData.password = bcrypt.hashSync(userData.password, 10);
    }

    // Sequelize will validate the required fields and check that
    // the email address is unique when creating the account.
    await User.create(userData);

    // The project requires a 201 response, a Location header
    // pointing to "/", and an empty response body.
    res.location('/').status(201).end();

  } catch (error) {

    // If Sequelize finds missing, invalid, or duplicate information,
    // I'll return a 400 response with the specific validation messages.
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      const errors = error.errors.map((err) => err.message);
      return res.status(400).json({ errors });
    } else {
      // Anything unexpected should go to the global error handler.
      throw error;
    }
  }
});

// I'm exporting this router so app.js can connect these routes to Express.
module.exports = router;
