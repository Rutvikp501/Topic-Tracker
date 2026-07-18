require('dotenv').config();
const path = require('path');

module.exports = {
  localExcelPath: process.env.LOCAL_EXCEL_PATH || 'data/topics.xlsx',
  driveDownloadUrl: process.env.DRIVE_DOWNLOAD_URL || '',
  outputDir: process.env.OUTPUT_DIR || 'output',
  stateFile: process.env.STATE_FILE || 'state/state.json',
  resetOnComplete: (process.env.RESET_ON_COMPLETE || 'false').toLowerCase() === 'true',

  resolve(p) {
    return path.isAbsolute(p) ? p : path.join(process.cwd(), p);
  },
};
