'use strict';

const express = require('express');
const { Course, User } = require('../models');
const authenticateUser = require('../middleware/auth-user');

const router = express.Router();

// GET /api/courses - return all courses with their associated User (200)
router.get('/courses', async (req, res) => {

  // I'm retrieving every course and including the information
  // about the user who created it. I don't need to expose database
  // timestamps or anyone's password in the API response.
  const courses = await Course.findAll({
    attributes: { exclude: ['createdAt', 'updatedAt'] },
    include: [
      {
        model: User,
        attributes: { exclude: ['password', 'createdAt', 'updatedAt'] },
      },
    ],
  });

  // Return the complete list of courses as JSON.
  res.status(200).json(courses);
});

// GET /api/courses/:id - return one course with its associated User (200)
router.get('/courses/:id', async (req, res) => {

  // I'm using the ID from the URL to find the specific course
  // and include the information about its creator.
  const course = await Course.findByPk(req.params.id, {
    attributes: { exclude: ['createdAt', 'updatedAt'] },
    include: [
      {
        model: User,
        attributes: { exclude: ['password', 'createdAt', 'updatedAt'] },
      },
    ],
  });

  // If the course exists, return it. If the ID doesn't match
  // anything in the database, let the requester know with a 404.
  if (course) {
    res.status(200).json(course);
  } else {
    res.status(404).json({ message: 'Course not found' });
  }
});

// POST /api/courses - create a course, return 201 with no content
router.post('/courses', authenticateUser, async (req, res) => {
  try {

    // I'm creating the course with the information submitted
    // in the request. The userId comes from the authenticated
    // account, not the request body, so users can't assign
    // a course to someone else's account.
    const course = await Course.create({
      title: req.body.title,
      description: req.body.description,
      estimatedTime: req.body.estimatedTime,
      materialsNeeded: req.body.materialsNeeded,
      userId: req.currentUser.id,
    });

    // The assignment requires the Location header to point
    // to the newly created course, with no response body.
    res.location(`/api/courses/${course.id}`).status(201).end();

  } catch (error) {
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      const errors = error.errors.map((err) => err.message);
      res.status(400).json({ errors });
    } else {
      throw error;
    }
  }
});

// PUT /api/courses/:id - update a course, return 204 with no content
router.put('/courses/:id', authenticateUser, async (req, res) => {
  try {

    // First, I'm finding the course the user wants to update.
    const course = await Course.findByPk(req.params.id);

    // If the course doesn't exist, there's nothing to update.
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Before changing anything, I need to confirm that this course
    // belongs to the person making the request.
    if (course.userId !== req.currentUser.id) {
      return res.status(403).json({ message: 'Access Denied' });
    }

    // The assignment requires a title and description when updating.
    // I'm also keeping the existing optional values if they aren't
    // included in the request.
    const courseUpdates = {
      title: req.body.title,
      description: req.body.description,
      estimatedTime: req.body.estimatedTime === undefined
        ? course.estimatedTime
        : req.body.estimatedTime,
      materialsNeeded: req.body.materialsNeeded === undefined
        ? course.materialsNeeded
        : req.body.materialsNeeded,
    };

   // I'm including the existing course's userId because I'm validating
// a temporary Course instance, not the existing course itself.
const courseToValidate = Course.build({
  ...courseUpdates,
  userId: course.userId,
});

await courseToValidate.validate();

    // The course belongs to this user and the submitted information
    // passed validation, so I can save the changes.
    await course.update(courseUpdates);

    // A successful update returns 204 with no response body.
    res.status(204).end();

  } catch (error) {
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      const errors = error.errors.map((err) => err.message);
      res.status(400).json({ errors });
    } else {
      throw error;
    }
  }
});

// DELETE /api/courses/:id - delete a course, return 204 with no content
router.delete('/courses/:id', authenticateUser, async (req, res) => {

  // Find the course the user wants to delete.
  const course = await Course.findByPk(req.params.id);

  // If the course doesn't exist, return a 404.
  if (!course) {
    return res.status(404).json({ message: 'Course not found' });
  }

  // A user should only be able to delete their own course.
  // If the IDs don't match, deny the request.
  if (course.userId !== req.currentUser.id) {
    return res.status(403).json({ message: 'Access Denied' });
  }

  // The course belongs to the authenticated user, so it's safe to delete.
  await course.destroy();

  // A successful deletion returns 204 with no response body.
  res.status(204).end();
});

// I'm exporting the router so app.js can connect these endpoints to Express.
module.exports = router;