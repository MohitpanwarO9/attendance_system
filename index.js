const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const {
  addStudent,
  getStudents,
  saveAttendance,
  getAttendanceForDate,
} = require("./attendanceService");

const app = express();
const PORT = 4000;
const path = require("path");

app.use(cors());
app.use(bodyParser.json());

// Add a student (only once)
app.post("/students", (req, res) => {
  const { roll, name } = req.body;

  if (!roll || !name) {
    return res.status(400).json({ error: "roll and name are required" });
  }

  addStudent(roll, name);
  res.json({ success: true });
});


// Get all students
app.get("/students", (req, res) => {
  const students = getStudents();
  res.json(students);
});

// Get attendance for a specific date
app.get("/attendance", (req, res) => {
  const { date } = req.query; // YYYY-MM-DD
  if (!date) {
    return res.status(400).json({ error: "date query param required" });
  }
  const data = getAttendanceForDate(date);
  res.json(data);
});

// Save attendance for a date
app.post("/attendance", (req, res) => {
  const { date, records } = req.body;
  if (!date || !Array.isArray(records)) {
    return res.status(400).json({ error: "date and records are required" });
  }

  saveAttendance(date, records);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});

app.get("/download-csv", (req, res) => {
  const filePath = path.join(__dirname, "attendance.csv");
  res.download(filePath, "attendance.csv"); // filename for the download
});