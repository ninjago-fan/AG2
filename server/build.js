// Makes worker.js, the one file to paste into Cloudflare:  node server/build.js
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n').replace(/^if \(typeof module.*\n/gm, '');
fs.writeFileSync(path.join(__dirname, 'worker.js'), '// MADE BY server/build.js. Change the files it is made from instead.\n\n'
  + ['../src/systems/Clean.js', 'rules.js', 'worker-main.js'].map(read).join('\n'));
