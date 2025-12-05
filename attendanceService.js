const fs = require("fs");
const path = require("path");

const FILE_PATH = path.join(__dirname, "attendance.csv");

// Ensure file exists with just "name" header
function initFile() {
  if (!fs.existsSync(FILE_PATH)) {
    fs.writeFileSync(FILE_PATH, "name\n", "utf8");
  }
}

// Read CSV into { header: [], rows: [{ name, cols: [...] }] }
function readCsv() {
  initFile();
  const data = fs.readFileSync(FILE_PATH, "utf8").trim();
  if (!data) return { header: ["name"], rows: [] };

  const lines = data.split("\n");
  const header = lines[0].split(",");

  const rows = lines.slice(1).map((line) => {
    if (!line.trim()) return null;
    const parts = line.split(",");
    return {
      name: parts[0],
      cols: parts.slice(1),
    };
  }).filter(Boolean);

  return { header, rows };
}

// Write CSV back
function writeCsv({ header, rows }) {
  const lines = [];
  lines.push(header.join(","));
  for (const row of rows) {
    const line = [row.name, ...row.cols].join(",");
    lines.push(line);
  }
  fs.writeFileSync(FILE_PATH, lines.join("\n"), "utf8");
}

// Add student (once)
function addStudent(name) {
  const { header, rows } = readCsv();
  if (rows.find(r => r.name === name)) {
    return; // already exists
  }
  const numDateCols = header.length - 1; // exclude "name"
  const cols = Array(numDateCols).fill(""); // empty for past days
  rows.push({ name, cols });
  writeCsv({ header, rows });
}

// Get list of all students
function getStudents() {
  const { rows } = readCsv();
  return rows.map(r => r.name);
}

// Ensure date column exists
function ensureDateColumn(dateStr) {
  const csv = readCsv();
  let { header, rows } = csv;

  if (!header.includes(dateStr)) {
    header.push(dateStr);
    // Extend each row with empty value for this new date
    rows = rows.map(r => ({
      name: r.name,
      cols: [...r.cols, ""],
    }));
    writeCsv({ header, rows });
  }
}

// Save attendance for a given date
// records = [{ name: "Alice", status: "P" }, ...]
function saveAttendance(dateStr, records) {
  const csv = readCsv();
  let { header, rows } = csv;

  // Ensure date column
  if (!header.includes(dateStr)) {
    header.push(dateStr);
    rows = rows.map(r => ({
      name: r.name,
      cols: [...r.cols, ""],
    }));
  }

  const dateIndex = header.indexOf(dateStr) - 1; // -1 because cols excludes "name"

  // Make lookup from name -> status
  const statusMap = {};
  for (const rec of records) {
    statusMap[rec.name] = rec.status;
  }

  // Update rows
  rows = rows.map(r => {
    // Ensure cols length matches header-1
    while (r.cols.length < header.length - 1) {
      r.cols.push("");
    }
    if (statusMap[r.name] !== undefined) {
      r.cols[dateIndex] = statusMap[r.name];
    }
    return r;
  });

  writeCsv({ header, rows });
}

// Get attendance for specific date
function getAttendanceForDate(dateStr) {
  const { header, rows } = readCsv();
  const dateIndex = header.indexOf(dateStr);
  if (dateIndex === -1) {
    // No attendance recorded yet
    return rows.map(r => ({
      name: r.name,
      status: "",
    }));
  }
  const idx = dateIndex - 1; // inside cols

  return rows.map(r => ({
    name: r.name,
    status: r.cols[idx] || "",
  }));
}

module.exports = {
  addStudent,
  getStudents,
  saveAttendance,
  getAttendanceForDate,
};
