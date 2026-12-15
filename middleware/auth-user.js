'use strict';

const auth = require('basic-auth');
const bcrypt = require('bcryptjs');
const { User } = require('../models');

// I'm checking the login information against the User table.
const authenticateUser = async (req, res, next) => {
  let message;
  const credentials = auth(req);

  // No credentials means there's no reason to continue.
  if (!credentials || !credentials.name || !credentials.pass) {
    return res.status(401).json({ message: 'Access Denied' });
  }

  try {
    const user = await User.findOne({
      where: { emailAddress: credentials.name },
    });

    if (user) {
      const authenticated = bcrypt.compareSync(
        credentials.pass,
        user.password
      );

      if (authenticated) {
        console.log(`Authentication successful for username: ${user.emailAddress}`);

        // I'm attaching the user to the request so the routes know who is logged in.
        req.currentUser = user;
        return next();
      } else {
        message = `Authentication failure for username: ${user.emailAddress}`;
      }
    } else {
      message = `User not found for username: ${credentials.name}`;
    }

    console.warn(message);
    return res.status(401).json({ message: 'Access Denied' });

  } catch (error) {
    return next(error);
  }
};

module.exports = authenticateUser;
