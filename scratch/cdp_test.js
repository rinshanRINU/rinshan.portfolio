const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Ensure output directory exists
const screenshotsDir = path.join(__dirname, 'screenshots');
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Start server
require('../server.js');

async function main() {
  await wait(600);
  console.log('Static server started.');

  const chromePaths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    (process.env.LOCALAPPDATA || '') + '\\Google\\Chrome\\Application\\chrome.exe'
  ];
  const chromePath = chromePaths.find(p => p && fs.existsSync(p));
  if (!chromePath) {
    console.error('Chrome executable not found');
    process.exit(1);
  }

  const cdpPort = 9224;
  const userDir = path.join(__dirname, 'chrome_test_profile_' + Date.now());

  const chromeProc = spawn(chromePath, [
    `--remote-debugging-port=${cdpPort}`,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-extensions',
    `--user-data-dir=${userDir}`
  ]);

  await wait(1800);

  // Get Page targets
  const targets = await new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${cdpPort}/json`, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve(JSON.parse(d)));
    }).on('error', reject);
  });

  const pageTarget = targets.find(t => t.type === 'page' && !t.url.startsWith('chrome-extension://')) || targets[0];
  console.log('Connecting to target:', pageTarget.url);

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

  let idCounter = 1;
  const callbacks = new Map();
  const consoleErrors = [];

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === 'Runtime.consoleAPICalled') {
      const type = msg.params.type;
      const text = msg.params.args.map(a => a.value || a.description).join(' ');
      console.log(`[Browser Console ${type}]:`, text);
      if (type === 'error') consoleErrors.push(text);
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      console.error('[Browser Exception]:', msg.params.exceptionDetails.text, msg.params.exceptionDetails.exception?.description);
      consoleErrors.push(msg.params.exceptionDetails.text);
    }
    if (msg.id && callbacks.has(msg.id)) {
      const cb = callbacks.get(msg.id);
      callbacks.delete(msg.id);
      if (msg.error) cb.reject(msg.error);
      else cb.resolve(msg.result);
    }
  };

  await new Promise((resolve) => ws.onopen = resolve);
  console.log('CDP WebSocket connected.');

  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = idCounter++;
      callbacks.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await send('Runtime.enable');
  await send('Page.enable');
  await send('DOM.enable');

  // Helper to test page
  async function testPage(url, prefix) {
    console.log(`\n--- Testing ${url} (Desktop 1440x900) ---`);
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });

    await send('Page.navigate', { url });
    await wait(2500); // Allow preloader and hero reveal

    // Check title and key DOM elements
    const evalTitle = await send('Runtime.evaluate', { expression: 'document.title' });
    console.log('Page Title:', evalTitle.result.value);

    const evalChecks = await send('Runtime.evaluate', {
      expression: `({
        hasTimeline: !!document.getElementById('timeline'),
        hasWorksGrid: !!document.getElementById('all-works-grid') || !!document.querySelector('.projects-grid'),
        projectCount: document.querySelectorAll('.project-card').length,
        hasLightbox: !!document.getElementById('video-modal'),
        html5VideoExists: !!document.getElementById('lightbox-video'),
        timecodeText: document.getElementById('timeline-timecode')?.textContent || null,
        bodyTextSnippet: document.body.innerText.substring(0, 200).replace(/\\s+/g, ' ')
      })`,
      returnByValue: true
    });
    console.log('DOM Evaluation:', evalChecks.result.value);

    // Capture desktop screenshot
    const shotDesktop = await send('Page.captureScreenshot', { format: 'png' });
    const deskPath = path.join(screenshotsDir, `${prefix}_desktop.png`);
    fs.writeFileSync(deskPath, Buffer.from(shotDesktop.data, 'base64'));
    console.log(`Saved screenshot: ${deskPath}`);

    // Test Mobile viewport
    console.log(`--- Testing ${url} (Mobile 390x844) ---`);
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
      hasTouch: true
    });
    await wait(1000);

    const shotMobile = await send('Page.captureScreenshot', { format: 'png' });
    const mobPath = path.join(screenshotsDir, `${prefix}_mobile.png`);
    fs.writeFileSync(mobPath, Buffer.from(shotMobile.data, 'base64'));
    console.log(`Saved mobile screenshot: ${mobPath}`);
  }

  // Test index.html
  await testPage('http://localhost:3000/index.html', 'index');

  // Test works.html
  await testPage('http://localhost:3000/works.html', 'works');

  // Test filter tabs on works.html
  console.log('\n--- Testing Filter Tabs on works.html ---');
  await send('Runtime.evaluate', {
    expression: `
      const btn = document.querySelector('.filter-btn[data-filter="editing"]');
      if (btn) btn.click();
    `
  });
  await wait(600);
  const filterEval = await send('Runtime.evaluate', {
    expression: `({
      totalCards: document.querySelectorAll('.project-card').length,
      visibleCards: Array.from(document.querySelectorAll('.project-card')).filter(c => c.style.display !== 'none').length
    })`,
    returnByValue: true
  });
  console.log('Filter result for "editing":', filterEval.result.value);

  // Test Video Lightbox open
  console.log('\n--- Testing Lightbox Video Modal ---');
  await send('Runtime.evaluate', {
    expression: `
      const firstCard = document.querySelector('.project-card');
      if (firstCard) firstCard.click();
    `
  });
  await wait(800);
  const modalEval = await send('Runtime.evaluate', {
    expression: `({
      modalIsOpen: document.getElementById('video-modal').classList.contains('open'),
      videoSrc: document.getElementById('lightbox-video').src,
      videoIsPaused: document.getElementById('html5-player-container').classList.contains('is-paused')
    })`,
    returnByValue: true
  });
  console.log('Modal state:', modalEval.result.value);

  const shotModal = await send('Page.captureScreenshot', { format: 'png' });
  const modalPath = path.join(screenshotsDir, 'lightbox_modal.png');
  fs.writeFileSync(modalPath, Buffer.from(shotModal.data, 'base64'));
  console.log(`Saved modal screenshot: ${modalPath}`);

  // Close modal via Escape key
  await send('Runtime.evaluate', {
    expression: `
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    `
  });
  await wait(400);

  const modalClosedEval = await send('Runtime.evaluate', {
    expression: `document.getElementById('video-modal').classList.contains('open')`,
    returnByValue: true
  });
  console.log('Modal is open after ESC:', modalClosedEval.result.value);

  ws.close();
  chromeProc.kill();
  try {
    fs.rmSync(userDir, { recursive: true, force: true });
  } catch (e) {}

  console.log('\n======================================');
  console.log('CONSOLE ERRORS COUNT:', consoleErrors.length);
  if (consoleErrors.length > 0) {
    console.error('Console Errors:', consoleErrors);
  }
  console.log('AUTOMATED CDP VERIFICATION COMPLETE!');
  console.log('======================================');
  process.exit(consoleErrors.length > 0 ? 1 : 0);
}

main().catch(err => {
  console.error('CDP Test Failure:', err);
  process.exit(1);
});
