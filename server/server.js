const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const attendanceRoutes = require('./routes/attendance');
const Attendance = require('./models/Attendance');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/attendance', attendanceRoutes);

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/attendance_db';
const PORT = process.env.PORT || 5000;

async function seedInitialData() {
  const count = await Attendance.countDocuments();
  if (count === 0) {
    await Attendance.insertMany([
      { studentName: 'Ava Johnson', date: '2026-05-05', status: 'Present' },
      { studentName: 'Liam Brown', date: '2026-05-05', status: 'Absent' },
      { studentName: 'Mia Davis', date: '2026-05-05', status: 'Present' }
    ]);
    console.log('Seeded initial attendance records');
  }
}

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    await seedInitialData();
    app.listen(PORT, () => {
      console.log(`Attendance API listening on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  });
