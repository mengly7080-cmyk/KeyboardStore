'use strict';

const fs = require('fs');

// Turn the text of a .env file into an object.
//   # comment
//   KEY=value
//   KEY="value with spaces"
function parseEnv(text) {
  const result = {};
  for (const line of String(text).split(/\r?\n/)) {
    const match = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (!match) continue;
    let value = match[2];
    const quoted = /^(['"])(.*)\1$/.exec(value);
    if (quoted) value = quoted[2];
    else value = value.replace(/\s+#.*$/, ''); // strip trailing "# comment" on unquoted values
    result[match[1]] = value;
  }
  return result;
}

// Read a .env file (if there is one) into process.env.
// Variables that are already set in the real environment always win.
function loadDotEnv(file, env = process.env) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return;
    throw err;
  }
  for (const [key, value] of Object.entries(parseEnv(text))) {
    if (env[key] === undefined) env[key] = value;
  }
}

module.exports = { parseEnv, loadDotEnv };
