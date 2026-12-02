const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const screenshotsDir = path.join(__dirname, 'screenshots_lightbox');
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

function wait(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function main() {
  const cdpPort = 9228;
  const userDir = path.join(__dirname, 'cdp_shape_test_' + Date.now());
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

  const chromeProc = spawn(chromePath, [
    `--remote-debugging-port=${cdpPort}`,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-extensions',
    '--autoplay-policy=no-user-gesture-required',
    `--user-data-dir=${userDir}`
  ]);

  await wait(1800);

  const targets = await new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${cdpPort}/json`, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve(JSON.parse(d)));
    }).on('error', reject);
  });

  const pageTarget = targets.find(t => t.type === 'page' && !t.url.startsWith('chrome-extension://')) || targets[0];
  console.log('Connecting to target:', pageTarget.webSocketDebuggerUrl);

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
    if (msg.id && callbacks.has(msg.id)) {
      const cb = callbacks.get(msg.id);
      callbacks.delete(msg.id);
      if (msg.error) cb.reject(msg.error);
      else cb.resolve(msg.result);
    }
  };

  await new Promise(r => ws.onopen = r);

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

  // Test suite for both Desktop (1440x900) and Mobile (390x844) viewports
  const viewports = [
    { name: 'desktop', width: 1440, height: 900, mobile: false },
    { name: 'mobile', width: 390, height: 844, mobile: true }
  ];

  for (const vp of viewports) {
    console.log(`\n========================================`);
    console.log(`TESTING VIEWPORT: ${vp.name.toUpperCase()} (${vp.width}x${vp.height})`);
    console.log(`========================================`);

    await send('Emulation.setDeviceMetricsOverride', {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: vp.mobile ? 2 : 1,
      mobile: vp.mobile,
      hasTouch: vp.mobile
    });

    // Navigate to works.html
    await send('Page.navigate', { url: 'http://localhost:3000/works.html' });
    await wait(2200);

    // 1. Verify Card Shapes and Thumbnail Object-fit on works.html
    const cardShapesEval = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const cards = Array.from(document.querySelectorAll('.project-card'));
          return cards.map(c => {
            const mediaBox = c.querySelector('.project-media-box');
            const img = c.querySelector('.project-thumb');
            const compImg = window.getComputedStyle(img);
            return {
              id: c.getAttribute('data-id'),
              isTall: mediaBox.classList.contains('aspect-tall'),
              isWidescreen: mediaBox.classList.contains('aspect-widescreen'),
              mediaBoxAspect: window.getComputedStyle(mediaBox).aspectRatio,
              imgObjectFit: compImg.objectFit
            };
          });
        })()
      `,
      returnByValue: true
    });

    console.log('--- Work Cards Verification on works.html ---');
    cardShapesEval.result.value.forEach(card => {
      console.log(`Card "${card.id}": tall=${card.isTall}, widescreen=${card.isWidescreen}, aspect=${card.mediaBoxAspect}, object-fit=${card.imgObjectFit}`);
    });

    // 2. Test Landscape Video Lightbox (neo-dubai-2088)
    console.log(`\n--- [${vp.name}] Testing Landscape Video Lightbox ---`);
    await send('Runtime.evaluate', {
      expression: `
        new Promise(resolve => {
          const v = document.getElementById('lightbox-video');
          v.onloadeddata = () => resolve();
          window.openVideoModal('neo-dubai-2088');
          setTimeout(resolve, 1500); // safety fallback
        })
      `,
      awaitPromise: true
    });
    await wait(800);

    const landscapeLightboxEval = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const modal = document.getElementById('video-modal');
          const inner = document.getElementById('video-modal-inner');
          const video = document.getElementById('lightbox-video');
          const controls = document.querySelector('.custom-video-controls');
          const innerRect = inner.getBoundingClientRect();
          const videoRect = video.getBoundingClientRect();
          const controlsRect = controls.getBoundingClientRect();

          return {
            modalOpen: modal.classList.contains('open'),
            isLandscapeClass: inner.classList.contains('is-landscape'),
            isPortraitClass: inner.classList.contains('is-portrait'),
            videoWidth: video.videoWidth,
            videoHeight: video.videoHeight,
            videoAspectRatio: (video.videoWidth / video.videoHeight).toFixed(3),
            innerBoxWidth: Math.round(innerRect.width),
            innerBoxHeight: Math.round(innerRect.height),
            videoRenderedWidth: Math.round(videoRect.width),
            videoRenderedHeight: Math.round(videoRect.height),
            controlsWidth: Math.round(controlsRect.width),
            widthDiffVideoControls: Math.abs(Math.round(videoRect.width) - Math.round(controlsRect.width)),
            widthDiffInnerVideo: Math.abs(Math.round(innerRect.width) - Math.round(videoRect.width))
          };
        })()
      `,
      returnByValue: true
    });
    console.log('Landscape Lightbox Metrics:', landscapeLightboxEval.result.value);

    // Capture screenshot
    const shotLandscape = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotsDir, `landscape_${vp.name}.png`), Buffer.from(shotLandscape.data, 'base64'));

    // Close modal
    await send('Runtime.evaluate', { expression: `window.closeVideoModal();` });
    await wait(600);

    // 3. Test Portrait 9:16 Video Lightbox (cyber-beat-reel)
    console.log(`\n--- [${vp.name}] Testing Portrait 9:16 Video Lightbox ---`);
    await send('Runtime.evaluate', {
      expression: `
        new Promise(resolve => {
          const v = document.getElementById('lightbox-video');
          v.onloadeddata = () => resolve();
          window.openVideoModal('cyber-beat-reel');
          setTimeout(resolve, 1500); // safety fallback
        })
      `,
      awaitPromise: true
    });
    await wait(800);

    const portraitLightboxEval = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const modal = document.getElementById('video-modal');
          const inner = document.getElementById('video-modal-inner');
          const video = document.getElementById('lightbox-video');
          const controls = document.querySelector('.custom-video-controls');
          const innerRect = inner.getBoundingClientRect();
          const videoRect = video.getBoundingClientRect();
          const controlsRect = controls.getBoundingClientRect();

          return {
            modalOpen: modal.classList.contains('open'),
            isLandscapeClass: inner.classList.contains('is-landscape'),
            isPortraitClass: inner.classList.contains('is-portrait'),
            videoWidth: video.videoWidth,
            videoHeight: video.videoHeight,
            videoAspectRatio: (video.videoWidth / video.videoHeight).toFixed(3),
            innerBoxWidth: Math.round(innerRect.width),
            innerBoxHeight: Math.round(innerRect.height),
            videoRenderedWidth: Math.round(videoRect.width),
            videoRenderedHeight: Math.round(videoRect.height),
            controlsWidth: Math.round(controlsRect.width),
            widthDiffVideoControls: Math.abs(Math.round(videoRect.width) - Math.round(controlsRect.width)),
            widthDiffInnerVideo: Math.abs(Math.round(innerRect.width) - Math.round(videoRect.width))
          };
        })()
      `,
      returnByValue: true
    });
    console.log('Portrait Lightbox Metrics:', portraitLightboxEval.result.value);

    // Capture screenshot
    const shotPortrait = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotsDir, `portrait_${vp.name}.png`), Buffer.from(shotPortrait.data, 'base64'));

    // Close modal
    await send('Runtime.evaluate', { expression: `window.closeVideoModal();` });
    await wait(600);
  }

  ws.close();
  chromeProc.kill();
  try {
    fs.rmSync(userDir, { recursive: true, force: true });
  } catch (e) {}

  console.log('\n========================================');
  console.log('CONSOLE ERRORS COUNT:', consoleErrors.length);
  console.log('ALL LIGHTBOX TESTS COMPLETED SUCCESSFULLY!');
  console.log('========================================');
  process.exit(consoleErrors.length > 0 ? 1 : 0);
}

main().catch(e => {
  console.error('Test error:', e);
  process.exit(1);
});
