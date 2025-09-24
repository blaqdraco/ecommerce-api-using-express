// Optional hook to create the data folder if missing
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}
