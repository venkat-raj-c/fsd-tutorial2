const express = require('express');
const Attendance = require('../models/Attendance');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const items = await Attendance.find().sort({ date: 1, studentName: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Unable to fetch attendance records' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { studentName, date, status } = req.body;
    const record = new Attendance({ studentName, date, status });
    await record.save();
    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ error: 'Unable to create attendance record' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const record = await Attendance.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!record) {
      return res.status(404).json({ error: 'Attendance record not found' });
    }

    res.json(record);
  } catch (error) {
    res.status(400).json({ error: 'Unable to update attendance status' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const record = await Attendance.findByIdAndDelete(id);

    if (!record) {
      return res.status(404).json({ error: 'Attendance record not found' });
    }

    res.json({ message: 'Record deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: 'Unable to delete attendance record' });
  }
});

module.exports = router;
