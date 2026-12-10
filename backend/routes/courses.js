const express = require('express');
const mongoose = require('mongoose');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const courses = await Course.find().sort({ courseId: 1 });
    res.json(courses);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { courseId, courseName } = req.body;
    if (!String(courseId || '').trim() || !String(courseName || '').trim()) {
      return res.status(400).json({ message: 'Course ID and course name are required.' });
    }
    const course = await Course.create({ courseId, courseName });
    res.status(201).json(course);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid course record ID.' });
    }
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });

    await Enrollment.deleteMany({ course: course._id });
    await course.deleteOne();
    res.json({ message: 'Course and related enrollments deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
