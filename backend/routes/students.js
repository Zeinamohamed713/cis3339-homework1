const express = require('express');
const mongoose = require('mongoose');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { studentId: { $regex: search, $options: 'i' } },
          ],
        }
      : {};
    const students = await Student.find(filter).sort({ name: 1 });
    res.json(students);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, studentId, id, phone, zip } = req.body;
    const normalizedId = String(studentId ?? id ?? '').trim();
    if (!String(name || '').trim() || !normalizedId || !String(phone || '').trim() || !String(zip || '').trim()) {
      return res.status(400).json({ message: 'Name, student ID, phone number, and ZIP code are required.' });
    }
    const student = await Student.create({ name, studentId: normalizedId, phone, zip });
    res.status(201).json(student);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid student record ID.' });
    }
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    await Enrollment.deleteMany({ student: student._id });
    await student.deleteOne();
    res.json({ message: 'Student and related enrollments deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
