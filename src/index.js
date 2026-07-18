const fs = require('fs');
const path = require('path');
const config = require('./config');
const { ensureSourceFile } = require('./ensureSourceFile');
const { readTopics } = require('./readTopics');
const { keyFor, loadState, saveState } = require('./state');

function slugify(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function run() {
  const excelPath = await ensureSourceFile();
  const topics = readTopics(excelPath);
  const state = loadState();
  const processed = new Set(state.processedKeys);

  let next = topics.find((row) => !processed.has(keyFor(row)));

  if (!next) {
    if (!config.resetOnComplete) {
      console.log('[done] All topics have already been processed. Nothing new to generate.');
      console.log('       Set RESET_ON_COMPLETE=true in .env to start the cycle over.');
      return;
    }
    console.log('[reset] All topics were processed — RESET_ON_COMPLETE is true, starting over.');
    state.processedKeys = [];
    processed.clear();
    next = topics[0];
    if (!next) {
      console.log('[done] The source file has no topics at all.');
      return;
    }
  }

  const outputDir = config.resolve(config.outputDir);
  fs.mkdirSync(outputDir, { recursive: true });

  const fileName = `${slugify(next.type)}-${slugify(next.topic)}.json`.replace(/^-/, '');
  const outputPath = path.join(outputDir, fileName);

  const payload = {
    type: next.type,
    topic: next.topic,
    description: next.description,
    generatedAt: new Date().toISOString(),
  };

  fs.writeFileSync(outputPath, JSON.stringify(payload, null, 2));

  state.processedKeys.push(keyFor(next));
  state.lastRunAt = payload.generatedAt;
  saveState(state);

  console.log(`[ok] Generated: ${outputPath}`);
  console.log(`     Type: ${next.type} | Topic: ${next.topic}`);
  console.log(`     Progress: ${state.processedKeys.length}/${topics.length} topics covered`);
}

run().catch((err) => {
  console.error('[error]', err.message);
  process.exit(1);
});
