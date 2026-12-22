'use strict';
// Zero-dependency verification of all independent regression scripts.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.cjs') && f !== path.basename(__filename)).sort();
let failed = 0;
for (const file of files) {
  console.log('\n=== ' + file + ' ===');
  const result = spawnSync(process.execPath, [path.join(__dirname, file)], { stdio: 'inherit', timeout: 120000 });
  if (result.status !== 0) {
    failed++;
    if (result.error) console.error(result.error.message);
  }
}
console.log('\n' + (files.length - failed) + '/' + files.length + ' testes aprovados.');
process.exitCode = failed || !files.length ? 1 : 0;
