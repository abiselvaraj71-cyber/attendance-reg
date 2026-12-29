import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const mongoUri = process.env.MONGODB_URI;
if (mongoUri) {
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 8000 });
    console.log('Connected to MongoDB.');
  } catch (error) {
    console.error(`MongoDB connection failed (${error.name}). Check MONGODB_URI and Atlas network access.`);
  }
} else {
  console.error('MONGODB_URI is not configured; database API requests will return 503.');
}

const studentSchema = new mongoose.Schema({
  studentId: { type: String, required: true, trim: true, unique: true },
  name: { type: String, required: true, trim: true },
  className: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
}, { timestamps: true });

const teacherSchema = new mongoose.Schema({
  teacherId: { type: String, required: true, trim: true, unique: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  classes: { type: [String], default: [] },
}, { timestamps: true });

const attendanceSchema = new mongoose.Schema({
  studentId: { type: String, required: true, trim: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  className: { type: String, required: true, trim: true },
  status: { type: String, required: true, enum: ['Present', 'Absent', 'Late'] },
  markedBy: { type: String, trim: true },
}, { timestamps: true });
attendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

const Student = mongoose.model('Student', studentSchema);
const Teacher = mongoose.model('Teacher', teacherSchema);
const Attendance = mongoose.model('Attendance', attendanceSchema);

const app = express();
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  res.json({ connected: mongoose.connection.readyState === 1 });
});

app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'MongoDB is not connected. Check the local .env configuration and Atlas network access.' });
  }
  next();
});

app.get('/api/students', async (req, res) => {
  const search = String(req.query.search || '').trim();
  const filter = {};
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(escaped, 'i');
    filter.$or = [
      { name: pattern },
      { studentId: pattern },
      { className: pattern },
      { department: pattern },
    ];
  }

  const students = await Student.find(filter).sort({ name: 1 }).lean();
  const studentIds = students.map(student => student.studentId);
  const totals = await Attendance.aggregate([
    { $match: { studentId: { $in: studentIds } } },
    { $group: {
      _id: '$studentId',
      present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
      absent: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } },
      late: { $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] } },
    } },
  ]);
  const byStudent = new Map(totals.map(item => [item._id, item]));
  res.json(students.map(student => {
    const total = byStudent.get(student.studentId) || { present: 0, absent: 0, late: 0 };
    const marked = total.present + total.absent + total.late;
    return {
      id: student.studentId,
      name: student.name,
      class: student.className,
      department: student.department,
      present: total.present,
      absent: total.absent,
      late: total.late,
      percent: marked ? Math.round(((total.present + total.late) / marked) * 100) : 0,
    };
  }));
});

app.post('/api/students', async (req, res) => {
  const { studentId, name, className, department } = req.body;
  if (![studentId, name, className, department].every(value => typeof value === 'string' && value.trim())) {
    return res.status(400).json({ error: 'studentId, name, className and department are required.' });
  }
  const student = await Student.create({ studentId, name, className, department });
  res.status(201).json(student);
});

app.put('/api/students/:studentId', async (req, res) => {
  const { name, className, department } = req.body;
  if (![name, className, department].every(value => typeof value === 'string' && value.trim())) {
    return res.status(400).json({ error: 'name, className and department are required.' });
  }
  const student = await Student.findOneAndUpdate(
    { studentId: req.params.studentId },
    { name, className, department },
    { new: true, runValidators: true },
  );
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  res.json(student);
});

app.delete('/api/students/:studentId', async (req, res) => {
  const student = await Student.findOneAndDelete({ studentId: req.params.studentId });
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  await Attendance.deleteMany({ studentId: student.studentId });
  res.status(204).end();
});

app.get('/api/teachers', async (req, res) => {
  const teachers = await Teacher.find().sort({ name: 1 }).lean();
  res.json(teachers);
});

app.post('/api/teachers', async (req, res) => {
  const { teacherId, name, email, classes = [] } = req.body;
  if (![teacherId, name, email].every(value => typeof value === 'string' && value.trim()) || !Array.isArray(classes)) {
    return res.status(400).json({ error: 'teacherId, name, email and a classes array are required.' });
  }
  const teacher = await Teacher.create({ teacherId, name, email, classes });
  res.status(201).json(teacher);
});

app.get('/api/attendance', async (req, res) => {
  const filter = {};
  if (req.query.date) filter.date = String(req.query.date);
  if (req.query.className) filter.className = String(req.query.className);
  res.json(await Attendance.find(filter).sort({ date: -1, studentId: 1 }).lean());
});

app.post('/api/attendance', async (req, res) => {
  const { date, className, markedBy, entries } = req.body;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || typeof className !== 'string' || !className.trim() || !Array.isArray(entries) || !entries.length) {
    return res.status(400).json({ error: 'A valid date, className and non-empty entries array are required.' });
  }
  if (entries.some(entry => !entry || typeof entry.studentId !== 'string' || !['Present', 'Absent', 'Late'].includes(entry.status))) {
    return res.status(400).json({ error: 'Each entry needs a studentId and a valid attendance status.' });
  }
  const studentIds = [...new Set(entries.map(entry => entry.studentId))];
  if (studentIds.length !== entries.length) {
    return res.status(400).json({ error: 'Each student can appear only once per attendance submission.' });
  }
  const existing = await Student.find({ studentId: { $in: studentIds }, className }).select('studentId').lean();
  if (existing.length !== studentIds.length) {
    return res.status(400).json({ error: 'One or more students do not exist in the selected class.' });
  }
  await Attendance.bulkWrite(entries.map(entry => ({
    updateOne: {
      filter: { studentId: entry.studentId, date },
      update: { $set: { className, status: entry.status, markedBy } },
      upsert: true,
    },
  })));
  res.json(await Attendance.find({ studentId: { $in: studentIds }, date }).lean());
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use((error, req, res, next) => {
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: error.message });
  }
  if (error?.code === 11000) return res.status(409).json({ error: 'That record already exists.' });
  console.error(error);
  res.status(500).json({ error: 'The request could not be completed.' });
});

const projectRoot = dirname(fileURLToPath(import.meta.url));
app.use(express.static(resolve(projectRoot, 'dist')));
app.get(/.*/, (req, res, next) => {
  res.sendFile(resolve(projectRoot, 'dist', 'index.html'), error => {
    if (error) next(error);
  });
});

const port = Number(process.env.PORT || 3001);
app.listen(port, process.env.HOST || '127.0.0.1', () => {
  console.log(`Attendify API listening on http://127.0.0.1:${port}`);
});
