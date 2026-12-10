const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const mongoose = require('mongoose');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');
const studentRoutes = require('./routes/students');
const courseRoutes = require('./routes/courses');
const enrollmentRoutes = require('./routes/enrollments');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(express.json({ limit: '1mb' }));
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

const frontendDist = path.resolve(__dirname, '../frontend/dist');
app.use(express.static(frontendDist));

// Serve the Vue entry point for client-side routes such as /courses and /enrollments.
app.use((req, res, next) => {
  if (req.method === 'GET' && req.accepts('html')) {
    return res.sendFile(path.join(frontendDist, 'index.html'), (error) => {
      if (error) next(error);
    });
  }
  return next();
});

app.use((error, _req, res, _next) => {
  if (error && error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body must contain valid JSON.' });
  }
  if (error && error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0];
    const label = field === 'studentId' ? 'Student ID' : field === 'courseId' ? 'Course ID' : 'Enrollment';
    return res.status(409).json({ message: `${label} already exists. Duplicate records are not allowed.` });
  }
  if (error && error.name === 'ValidationError') {
    const message = Object.values(error.errors).map((item) => item.message).join(' ');
    return res.status(400).json({ message });
  }
  if (error && error.name === 'CastError') {
    return res.status(400).json({ message: 'The supplied record ID is invalid.' });
  }
  console.error('Request error:', error);
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
});

async function startServer() {
  if (!MONGODB_URI) throw new Error('MONGODB_URI is missing. Add it to the root .env file.');
  await mongoose.connect(MONGODB_URI);
  // Explicitly initialize indexes so duplicate prevention works on a brand-new database.
  await Promise.all([Student.init(), Course.init(), Enrollment.init()]);
  app.listen(PORT, () => {
    console.log(`Student Management System is running at http://localhost:${PORT}`);
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start the application:', error.message);
  process.exit(1);
});
