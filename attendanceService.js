const fs = require("fs");
const path = require("path");

const FILE_PATH = path.join(__dirname, "attendance.csv");

// Ensure file exists with initial header: roll,name
function initFile() {
  if (!fs.existsSync(FILE_PATH)) {
    fs.writeFileSync(FILE_PATH, "roll,name\n", "utf8");
  }
}

// Read CSV file
function readCsv() {
  initFile();
  const data = fs.readFileSync(FILE_PATH, "utf8").trim();
  if (!data) return { header: ["roll", "name"], rows: [] };

  const lines = data.split("\n");
  const header = lines[0].split(",");

  const rows = lines.slice(1).map((line) => {
    if (!line.trim()) return null;
    const parts = line.split(",");
    return {
      roll: parts[0],
      name: parts[1],
      cols: parts.slice(2)
    };
  }).filter(Boolean);

  return { header, rows };
}

// Write CSV back to file
function writeCsv({ header, rows }) {
  const lines = [];
  lines.push(header.join(","));
  for (const row of rows) {
    const line = [row.roll, row.name, ...row.cols].join(",");
    lines.push(line);
  }
  fs.writeFileSync(FILE_PATH, lines.join("\n"), "utf8");
}

// Add student once (roll + name)
function addStudent(roll, name) {
  const { header, rows } = readCsv();

  // avoid duplicates
  if (rows.find(r => r.roll == roll)) {
    return;
  }

  const numDateCols = header.length - 2; // roll,name are fixed
  const cols = Array(numDateCols).fill("");

  rows.push({ roll, name, cols });
  writeCsv({ header, rows });
}

function getStudents() {
  const { rows } = readCsv();
  return rows.map(r => ({ roll: r.roll, name: r.name }));
}

// Ensure date column exists
function ensureDateColumn(dateStr) {
  let { header, rows } = readCsv();

  if (!header.includes(dateStr)) {
    header.push(dateStr);
    rows = rows.map(r => ({
      ...r,
      cols: [...r.cols, ""]
    }));
    writeCsv({ header, rows });
  }
}

// Save attendance
function saveAttendance(dateStr, records) {
  let { header, rows } = readCsv();

  if (!header.includes(dateStr)) {
    header.push(dateStr);
    rows = rows.map(r => ({
      ...r,
      cols: [...r.cols, ""]
    }));
  }

  const dateIndex = header.indexOf(dateStr) - 2; // skip roll,name

  const statusMap = {};
  for (const rec of records) {
    statusMap[rec.roll] = rec.status; // map by roll number
  }

  rows = rows.map(r => {
    while (r.cols.length < header.length - 2) {
      r.cols.push("");
    }
    if (statusMap[r.roll] !== undefined) {
      r.cols[dateIndex] = statusMap[r.roll];
    }
    return r;
  });

  writeCsv({ header, rows });
}

function getAttendanceForDate(dateStr) {
  const { header, rows } = readCsv();
  const dateIndex = header.indexOf(dateStr);

  if (dateIndex === -1) {
    return rows.map(r => ({
      roll: r.roll,
      name: r.name,
      status: ""
    }));
  }

  const idx = dateIndex - 2;

  return rows.map(r => ({
    roll: r.roll,
    name: r.name,
    status: r.cols[idx] || ""
  }));
}

module.exports = {
  addStudent,
  getStudents,
  saveAttendance,
  getAttendanceForDate,
};
