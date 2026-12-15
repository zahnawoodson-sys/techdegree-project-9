'use strict';

const express = require('express');
const morgan = require('morgan');
const { sequelize } = require('./models');
const userRoutes = require('./routes/users');
const courseRoutes = require('./routes/courses');

const app = express();

// Set up the logging option so I can turn on detailed error messages when needed.
const enableGlobalErrorLogging =
  process.env.ENABLE_GLOBAL_ERROR_LOGGING === 'true';

// Set up middleware to log requests and make incoming form and JSON data readable.
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Keep a simple welcome message at the root of the API.
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the REST API project!' });
});

// Both route files already include their resource paths (/users and /courses),
// so I only need to mount them at /api here.
app.use('/api', userRoutes);
app.use('/api', courseRoutes);

// If a request doesn't match one of the routes above, return a 404.
app.use((req, res) => {
  res.status(404).json({ message: 'Route Not Found' });
});

// Catch errors passed through the app and return a consistent error response.
app.use((err, req, res, next) => {
  if (enableGlobalErrorLogging) {
    console.error(`Global error handler: ${err.stack}`);
  }

  res.status(err.status || 500).json({
    message: err.message,
    error: {},
  });
});

// Use the required port, with 5000 as the default.
app.set('port', process.env.PORT || 5000);

// Make sure the database connection works before starting the server.
// That way, the API isn't running when it can't communicate with the database.
sequelize.authenticate()
  .then(() => {
    console.log('Database connection successful!');

    const server = app.listen(app.get('port'), () => {
      console.log(
        `Express server is listening on port ${server.address().port}`
      );
    });
  })
  .catch((error) => {
    console.error('Unable to connect to the database:', error);
  });
