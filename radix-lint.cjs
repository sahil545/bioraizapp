const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function findFiles(dir, text, result = []) {
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      findFiles(full, text, result);
    } else if (stat.isFile()) {
      const content = fs.readFileSync(full, 'utf8');
      if (content.includes(text)) {
        result.push(full);
      }
    }
  }
  return result;
}

const files = findFiles('src', '<SelectItem');

if (files.length === 0) {
  process.exit(0);
}

const cmd = `eslint --config config/eslint/eslint.radix.config.js --fix ${files.join(' ')}`;
execSync(cmd, { stdio: 'inherit' });
