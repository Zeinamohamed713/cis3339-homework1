const express = require('express');
const mongoose = require('mongoose');
const Enrollment = require('../models/Enrollment');
const Student = require('../models/Student');
const Course = require('../models/Course');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.courseId) {
      if (!mongoose.isValidObjectId(req.query.courseId)) {
        return res.status(400).json({ message: 'Invalid course selection.' });
      }
      filter.course = req.query.courseId;
    }
    const enrollments = await Enrollment.find(filter)
      .populate('student', 'name studentId phone zip')
      .populate('course', 'courseId courseName')
      .sort({ createdAt: -1 });
    res.json(enrollments);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { studentId, courseId } = req.body;
    if (!mongoose.isValidObjectId(studentId) || !mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ message: 'Please select a valid student and course.' });
    }
    const [student, course] = await Promise.all([
      Student.findById(studentId),
      Course.findById(courseId),
    ]);
    if (!student) return res.status(404).json({ message: 'The selected student no longer exists.' });
    if (!course) return res.status(404).json({ message: 'The selected course no longer exists.' });

    const enrollment = await Enrollment.create({ student: student._id, course: course._id });
    await enrollment.populate([
      { path: 'student', select: 'name studentId phone zip' },
      { path: 'course', select: 'courseId courseName' },
    ]);
    res.status(201).json(enrollment);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid enrollment record ID.' });
    }
    const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found.' });
    res.json({ message: 'Enrollment removed successfully.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
