const fs = require('node:fs');
const path = require('node:path');
const { hosting } = require('./firebase.json');

// Review every addition to the public site explicitly.
const allowed = new Set([
  'app.js',
  'assets/ai-support-photo-v19.png',
  'assets/course-desktop-v17.jpg',
  'assets/course-intro-work-01.jpg',
  'assets/course-intro-work-02.jpg',
  'assets/course-intro-work-03.jpg',
  'assets/course-intro-work-04.jpg',
  'assets/course-intro-work-05.jpg',
  'assets/course-intro-work-06.jpg',
  'assets/course-mobile-v17.jpg',
  'assets/course-work.jpg',
  'assets/hero-resources-poster-v7.jpg',
  'assets/hero-resources-v7.mp4',
  'assets/pudding-concept.png',
  'assets/pudding-photo-20261114.webp',
  'assets/teamkaikei-home-v12.jpg',
  'assets/teamnote-idea-v12.jpg',
  'course-guide.css',
  'course-guide.js',
  'course-intro-hero.js',
  'course-intro-voices.js',
  'course-intro.css',
  'hero-bg.jpg',
  'hero-bg.png',
  'index.html',
  'jigyo-zukuri.html',
  'styles.css',
  'team-kaikei.css',
  'team-kaikei.html',
]);
const excluded = new Set([
  'firebase.json', 'check-hosting.cjs', '.firebaserc', 'README.md', 'assets/README.md'
]);
const root = __dirname;
if (hosting.site !== 'sesshu-shigen' || hosting.public !== '.' ||
    (process.env.RESOURCE_DIR && path.resolve(process.env.RESOURCE_DIR) !== root)) {
  throw new Error('Unexpected Hosting site or public directory');
}

const requiredExclusions = [
  'firebase.json', 'check-hosting.cjs', '.firebaserc', '**/.*/**', '**/.git/**', '**/*.md'
];
for (const pattern of requiredExclusions) {
  if (!hosting.ignore.includes(pattern)) {
    throw new Error('Missing Hosting exclusion: ' + pattern);
  }
}

function inspect(directory) {
  for (const entry of fs.readdirSync(path.join(root, directory), { withFileTypes: true })) {
    const file = path.posix.join(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error('Symlink blocked: ' + file);
    if (entry.isDirectory() && ['.git', '.firebase', '.github', 'node_modules'].includes(file)) {
      if (!hosting.ignore.includes('**/' + file + '/**')) throw new Error('Unsafe directory: ' + file);
      continue;
    }
    if (entry.isDirectory() && file === 'assets') {
      inspect(file);
      continue;
    }
    if (!entry.isFile()) throw new Error('Unexpected directory or special file: ' + file);
    if (excluded.has(file)) continue;
    if (!allowed.delete(file)) throw new Error('Unexpected file: ' + file);
    if (!fs.statSync(path.join(root, file)).size) throw new Error('Empty file: ' + file);
  }
}

const count = allowed.size;
inspect('');
if (allowed.size) throw new Error('Missing files: ' + [...allowed].join(', '));
console.log('Hosting check passed: ' + count + ' approved files');
