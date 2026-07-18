const fs = require('fs');
const path = require('path');
const config = require('./config');

function keyFor(row) {
  return `${row.type}::${row.topic}`.toLowerCase();
}

function loadState() {
  const statePath = config.resolve(config.stateFile);

  if (!fs.existsSync(statePath)) {
    return { processedKeys: [], lastRunAt: null };
  }

  const raw = fs.readFileSync(statePath, 'utf-8');
  return JSON.parse(raw);
}

function saveState(state) {
  const statePath = config.resolve(config.stateFile);
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
}

module.exports = { keyFor, loadState, saveState };
