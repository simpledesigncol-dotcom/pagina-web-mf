import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

if (fs.existsSync(BASE_HTML_PATH)) {
  console.log('SPA dist/index.html verified.');
}
