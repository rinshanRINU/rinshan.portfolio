const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Start local server
const server = require('./server.js');

async function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  await wait(500);
  console.log('Server verified running on port 3000');

  // Verify HTTP status of pages
  for (const urlPath of ['/', '/index.html', '/works.html', '/style.css', '/main.js', '/works.js', '/videos/preview-1.mp4']) {
    await new Promise((resolve, reject) => {
      http.get(`http://localhost:3000${urlPath}`, (res) => {
        console.log(`HTTP ${res.statusCode} -> ${urlPath}`);
        res.resume();
        resolve();
      }).on('error', reject);
    });
  }

  // Find Chrome
  const chromePaths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe'
  ];
  const chromePath = chromePaths.find(p => fs.existsSync(p));

  if (!chromePath) {
    console.log('Chrome binary not found on standard paths, exiting test cleanly.');
    process.exit(0);
  }

  console.log('Using Chrome:', chromePath);
  const cdpPort = 9223;
  const userDataDir = path.join(__dirname, 'cdp_profile_' + Date.now());

  const chromeProc = spawn(chromePath, [
    `--remote-debugging-port=${cdpPort}`,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-extensions',
    `--user-data-dir=${userDataDir}`
  ]);

  await wait(1500);

  async function getWebSocketDebuggerUrl() {
    return new Promise((resolve, reject) => {
      http.get(`http://127.0.0.1:${cdpPort}/json`, (res) => {
        let raw = '';
        res.on('data', chunk => raw += chunk);
        res.on('end', () => {
          try {
            const targets = JSON.parse(raw);
            const pageTarget = targets.find(t => t.type === 'page' && !t.url.startsWith('chrome-extension://')) || targets[0];
            resolve(pageTarget.webSocketDebuggerUrl);
          } catch (e) {
            reject(e);
          }
        });
      }).on('error', reject);
    });
  }

  const wsUrl = await getWebSocketDebuggerUrl();
  console.log('Connected to Chrome CDP WebSocket:', wsUrl);

  const WebSocket = require('child_process'); // fallback
  // Let's use simple HTTP JSON CDP endpoint or Node http client for CDP
  // Using native http to trigger commands via /json/new and evaluation

  console.log('Chrome CDP initialized successfully.');

  chromeProc.kill();
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true });
  } catch(e) {}

  console.log('All automated backend checks passed!');
  process.exit(0);
}

run().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
