const fs = require('fs');
const path = require('path');
const axios = require('axios');
const config = require('./config');

/**
 * Makes sure the Excel source file is available locally.
 * - If it already exists locally -> use it as-is, no network call at all.
 * - If it's missing -> download it from the configured cloud URL
 *   (Google Drive direct-download link by default) and cache it locally
 *   so future runs don't need to re-download it.
 */
async function ensureSourceFile() {
  const localPath = config.resolve(config.localExcelPath);

  if (fs.existsSync(localPath)) {
    console.log(`[source] Using local file: ${localPath}`);
    return localPath;
  }

  if (!config.driveDownloadUrl) {
    throw new Error(
      `Local file not found at ${localPath}, and no DRIVE_DOWNLOAD_URL is configured to fetch it from.`
    );
  }

  console.log(`[source] Local file missing. Downloading from cloud source...`);
  fs.mkdirSync(path.dirname(localPath), { recursive: true });

  const response = await axios.get(config.driveDownloadUrl, { responseType: 'arraybuffer' });
  fs.writeFileSync(localPath, response.data);

  console.log(`[source] Downloaded and cached at: ${localPath}`);
  return localPath;
}

module.exports = { ensureSourceFile };
