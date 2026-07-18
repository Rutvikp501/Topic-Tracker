const XLSX = require('xlsx');

/**
 * Expects a sheet with header row containing (case-insensitive, any order):
 *   Type | Topic | Description
 *
 * Returns: [{ type, topic, description }, ...] in the same order as the sheet.
 */
function readTopics(filePath) {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  const rows = rawRows.map((row, i) => {
    const normalized = {};
    for (const key of Object.keys(row)) {
      normalized[key.trim().toLowerCase()] = String(row[key]).trim();
    }

    const type = normalized.type || '';
    const topic = normalized.topic || '';
    const description = normalized.description || normalized.desc || '';

    if (!topic) {
      throw new Error(`Row ${i + 2} in the Excel sheet is missing a "Topic" value.`);
    }

    return { type, topic, description };
  });

  return rows;
}

module.exports = { readTopics };
