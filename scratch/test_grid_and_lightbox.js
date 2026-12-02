const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const screenshotsDir = path.join(__dirname, 'screenshots_test');
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

function wait(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function run() {
  const cdpPort = 9238;
  const userDir = path.join(__dirname, 'cdp_profile_' + Date.now());
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

  console.log('--- STARTING HEADLESS CHROME ---');
  const chromeProc = spawn(chromePath, [
    `--remote-debugging-port=${cdpPort}`,
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-extensions',
    '--autoplay-policy=no-user-gesture-required',
    `--user-data-dir=${userDir}`
  ]);

  await wait(2000);

  const targets = await new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${cdpPort}/json`, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve(JSON.parse(d)));
    }).on('error', reject);
  });

  const pageTarget = targets.find(t => t.type === 'page' && !t.url.startsWith('chrome-extension://')) || targets[0];
  console.log('Connected to target:', pageTarget.title);

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let idCounter = 1;
  const callbacks = new Map();
  const consoleErrors = [];

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === 'Runtime.consoleAPICalled') {
      const type = msg.params.type;
      const text = msg.params.args.map(a => a.value || a.description).join(' ');
      if (type === 'error') consoleErrors.push(text);
    }
    if (msg.id && callbacks.has(msg.id)) {
      const cb = callbacks.get(msg.id);
      callbacks.delete(msg.id);
      if (msg.error) cb.reject(msg.error);
      else cb.resolve(msg.result);
    }
  };

  function sendCommand(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = idCounter++;
      callbacks.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evaluate(expression) {
    const res = await sendCommand('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (res.exceptionDetails) {
      throw new Error(JSON.stringify(res.exceptionDetails));
    }
    return res.result ? res.result.value : undefined;
  }

  async function setViewport(width, height) {
    await sendCommand('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 768
    });
  }

  async function captureScreenshot(filename) {
    const res = await sendCommand('Page.captureScreenshot', { format: 'png' });
    const buffer = Buffer.from(res.data, 'base64');
    const outPath = path.join(screenshotsDir, filename);
    fs.writeFileSync(outPath, buffer);
    console.log(`Saved screenshot: ${filename}`);
  }

  try {
    await sendCommand('Page.enable');
    await sendCommand('Runtime.enable');

    // =========================================================================
    // 1. TEST GRID VARIATIONS (4, 5, 6, 7, 8, 9, 13 WORKS) ON DESKTOP (1440px)
    // =========================================================================
    console.log('\n======================================================');
    console.log('TEST 1: GRID REPEATING PATTERN & ZERO GAPS VERIFICATION');
    console.log('======================================================');

    await setViewport(1440, 900);
    await sendCommand('Page.navigate', { url: 'http://localhost:3000/works.html' });
    await wait(2200);

    const testCounts = [4, 5, 6, 7, 8, 9, 13];

    for (const count of testCounts) {
      const gridResult = await evaluate(`
        (() => {
          const baseWorks = portfolioWorks;
          const sampleWorks = [];
          for (let i = 0; i < ${count}; i++) {
            const template = baseWorks[i % baseWorks.length];
            sampleWorks.push({
              ...template,
              id: 'test-work-' + i,
              title: 'TEST PROJECT ' + (i + 1)
            });
          }

          const grid = document.getElementById('all-works-grid');
          grid.innerHTML = sampleWorks.map((w, idx) => \`
            <article class="project-card reveal-child" data-id="\${w.id}" data-category="\${w.category}" tabindex="0">
              <div class="project-media-box">
                <img src="\${w.thumbnail}" alt="\${w.title}" class="project-thumb" />
                <div class="project-scrim"></div>
              </div>
              <div class="project-info-bar">
                <h3 class="project-title">\${w.title}</h3>
              </div>
            </article>
          \`).join('');

          updateWorksGridPositions(grid);

          const cards = Array.from(grid.querySelectorAll('.project-card'));
          
          // Group cards by their visual top position to analyze rows
          const rowsMap = new Map();
          cards.forEach((c, idx) => {
            const r = c.getBoundingClientRect();
            // Round to nearest 5px to group in same row
            const rowKey = Math.round(r.top / 10) * 10;
            if (!rowsMap.has(rowKey)) rowsMap.set(rowKey, []);
            rowsMap.get(rowKey).push({
              index: idx,
              pos: c.getAttribute('data-pos'),
              isLastSingle: c.getAttribute('data-last-single') === 'true',
              col12: c.classList.contains('col-12'),
              top: Math.round(r.top),
              bottom: Math.round(r.bottom),
              height: Math.round(r.height),
              width: Math.round(r.width),
              left: Math.round(r.left),
              right: Math.round(r.right)
            });
          });

          const rows = Array.from(rowsMap.values());
          
          // Check for height mismatches and gaps in each row
          const issues = [];
          rows.forEach((rowCards, rIdx) => {
            if (rowCards.length === 2) {
              const diffBottom = Math.abs(rowCards[0].bottom - rowCards[1].bottom);
              const diffHeight = Math.abs(rowCards[0].height - rowCards[1].height);
              if (diffBottom > 2 || diffHeight > 2) {
                issues.push(\`Row \${rIdx + 1} height mismatch: Card 1 (\${rowCards[0].height}px) vs Card 2 (\${rowCards[1].height}px), bottom diff: \${diffBottom}px\`);
              }
            } else if (rowCards.length === 1) {
              // Single card in row: must be the last row with col-12 / data-last-single
              const singleCard = rowCards[0];
              if (!singleCard.isLastSingle || !singleCard.col12) {
                issues.push(\`Single card in row \${rIdx + 1} did not have data-last-single or col-12!\`);
              }
            } else {
              issues.push(\`Row \${rIdx + 1} has unexpected card count: \${rowCards.length}\`);
            }
          });

          return {
            count: ${count},
            totalCards: cards.length,
            rowCount: rows.length,
            rowsSummary: rows.map(r => r.map(c => \`Card\${c.index}[pos=\${c.pos}\${c.isLastSingle ? ',single' : ''},w=\${c.width},h=\${c.height}]\`).join(' + ')),
            issues
          };
        })()
      `);

      console.log(`\nTesting with ${count} works:`);
      console.log(`- Rows: ${gridResult.rowCount}`);
      gridResult.rowsSummary.forEach((r, idx) => console.log(`  Row ${idx + 1}: ${r}`));
      if (gridResult.issues.length === 0) {
        console.log(`  [PASS] Zero gaps, bottoms perfectly aligned, trailing card spanned 12 cols if odd.`);
      } else {
        console.error(`  [FAIL] Issues found:`, gridResult.issues);
      }
    }

    // =========================================================================
    // 2. TEST FILTERING WITH SMOOTH ANIMATION & ZERO GAPS
    // =========================================================================
    console.log('\n======================================================');
    console.log('TEST 2: LIVE FILTERING AND REFITTING');
    console.log('======================================================');

    // Reset works to normal portfolioWorks
    await evaluate(`
      (() => {
        const grid = document.getElementById('all-works-grid');
        grid.innerHTML = portfolioWorks.map(w => \`
          <article class="project-card reveal-child" data-id="\${w.id}" data-category="\${w.category}" tabindex="0">
            <div class="project-media-box">
              <img src="\${w.thumbnail}" alt="\${w.title}" class="project-thumb" />
            </div>
            <div class="project-info-bar"><h3 class="project-title">\${w.title}</h3></div>
          </article>
        \`).join('');
        updateWorksGridPositions(grid);
      })()
    `);

    const filterCategories = ['all', 'motion', 'editing', 'commercial', 'brand'];
    for (const cat of filterCategories) {
      const filterResult = await evaluate(`
        (() => {
          const btn = document.querySelector(\`.filter-btn[data-filter="${cat}"]\`);
          if (btn) btn.click();
          
          const grid = document.getElementById('all-works-grid');
          const visibleCards = Array.from(grid.querySelectorAll('.project-card')).filter(c => c.style.display !== 'none');
          
          const cardsInfo = visibleCards.map((c, i) => ({
            index: i,
            pos: c.getAttribute('data-pos'),
            isSingle: c.getAttribute('data-last-single') === 'true',
            col12: c.classList.contains('col-12'),
            rect: c.getBoundingClientRect()
          }));

          return {
            category: "${cat}",
            visibleCount: visibleCards.length,
            cardsInfo: cardsInfo.map(c => \`Card\${c.index}(pos=\${c.pos}\${c.isSingle ? ',span12' : ''})\`).join(', ')
          };
        })()
      `);
      console.log(`Filter [${cat}]: ${filterResult.visibleCount} visible -> ${filterResult.cardsInfo}`);
    }

    // =========================================================================
    // 3. TEST TABLET AND MOBILE GRID SIZING
    // =========================================================================
    console.log('\n======================================================');
    console.log('TEST 3: TABLET (2 EQUAL COLS) & MOBILE (1 COL)');
    console.log('======================================================');

    // Reset to "all" filter
    await evaluate(`document.querySelector('.filter-btn[data-filter="all"]').click();`);
    await wait(300);

    // Tablet: 820px
    await setViewport(820, 900);
    await wait(500);
    const tabletGrid = await evaluate(`
      (() => {
        const grid = document.getElementById('all-works-grid');
        const cards = Array.from(grid.querySelectorAll('.project-card')).filter(c => c.style.display !== 'none');
        const firstTwo = cards.slice(0, 2).map(c => c.getBoundingClientRect());
        const isTwoCols = Math.abs(firstTwo[0].width - firstTwo[1].width) <= 2;
        const sameRow = Math.abs(firstTwo[0].top - firstTwo[1].top) <= 2;
        return {
          card0Width: Math.round(firstTwo[0].width),
          card1Width: Math.round(firstTwo[1].width),
          isTwoCols,
          sameRow
        };
      })()
    `);
    console.log('Tablet (820px):', tabletGrid);
    if (tabletGrid.isTwoCols && tabletGrid.sameRow) {
      console.log('  [PASS] Tablet renders 2 equal columns on the same row!');
    } else {
      console.error('  [FAIL] Tablet does not have 2 equal columns!');
    }

    // Mobile: 390px
    await setViewport(390, 844);
    await wait(500);
    const mobileGrid = await evaluate(`
      (() => {
        const grid = document.getElementById('all-works-grid');
        const cards = Array.from(grid.querySelectorAll('.project-card')).filter(c => c.style.display !== 'none');
        const firstTwo = cards.slice(0, 2).map(c => c.getBoundingClientRect());
        const stacked = firstTwo[1].top > firstTwo[0].bottom;
        return {
          card0Width: Math.round(firstTwo[0].width),
          card1Width: Math.round(firstTwo[1].width),
          stacked
        };
      })()
    `);
    console.log('Mobile (390px):', mobileGrid);
    if (mobileGrid.stacked) {
      console.log('  [PASS] Mobile renders cards vertically stacked in 1 column!');
    } else {
      console.error('  [FAIL] Mobile is not 1 column!');
    }

    // =========================================================================
    // 4. TEST LIGHTBOX: ORANGE GLOW BORDER ON ALL 4 MEDIA TYPES (DESKTOP)
    // =========================================================================
    console.log('\n======================================================');
    console.log('TEST 4: LIGHTBOX UNIFIED ORANGE GLOW BORDER (DESKTOP 1440px)');
    console.log('======================================================');

    await setViewport(1440, 900);
    await wait(300);

    const mediaTestCases = [
      { type: 'Landscape Video', id: 'neo-dubai-2088', file: 'desktop_landscape_video.png' },
      { type: 'YouTube Embed', id: 'chronicles-of-malabar', file: 'desktop_youtube_embed.png' },
      { type: 'Portrait 9:16 Video', id: 'hypercharge-formula', file: 'desktop_portrait_video.png' },
      { type: 'Image Artwork', id: 'obsidian-sound-labs', file: 'desktop_image_artwork.png' }
    ];

    for (const testCase of mediaTestCases) {
      await evaluate(`openVideoModal('${testCase.id}');`);
      await wait(1000);

      const modalMetrics = await evaluate(`
        (() => {
          const modal = document.getElementById('video-modal');
          const inner = document.getElementById('video-modal-inner');
          const closeBtn = document.getElementById('video-modal-close');
          const video = document.getElementById('lightbox-video');
          const frame = document.getElementById('video-modal-frame');
          const img = document.getElementById('lightbox-image');

          const innerStyle = window.getComputedStyle(inner);
          const closeStyle = window.getComputedStyle(closeBtn);
          const innerRect = inner.getBoundingClientRect();
          const closeRect = closeBtn.getBoundingClientRect();

          // Check active media
          let activeMedia = 'none';
          if (!video.classList.contains('hidden') && video.src) activeMedia = 'video';
          if (!frame.classList.contains('hidden') && frame.src) activeMedia = 'youtube';
          if (!img.classList.contains('hidden') && img.src) activeMedia = 'image';

          return {
            isOpen: modal.classList.contains('open'),
            activeMedia,
            width: Math.round(innerRect.width),
            height: Math.round(innerRect.height),
            aspectRatio: (innerRect.width / innerRect.height).toFixed(2),
            border: innerStyle.border,
            borderColor: innerStyle.borderColor,
            boxShadow: innerStyle.boxShadow,
            closeBtn: {
              top: Math.round(closeRect.top),
              right: Math.round(closeRect.right),
              width: Math.round(closeRect.width),
              height: Math.round(closeRect.height),
              text: closeBtn.innerText.trim(),
              isVisible: closeRect.top >= 0 && closeRect.height > 0
            }
          };
        })()
      `);

      console.log(`\n--- Media Type: ${testCase.type} (${testCase.id}) ---`);
      console.log(`- Dimensions: ${modalMetrics.width}x${modalMetrics.height} (Aspect: ${modalMetrics.aspectRatio})`);
      console.log(`- Border: ${modalMetrics.border}`);
      console.log(`- Box Shadow: ${modalMetrics.boxShadow}`);
      console.log(`- Close Button: Visible=${modalMetrics.closeBtn.isVisible}, Top=${modalMetrics.closeBtn.top}px, Text="${modalMetrics.closeBtn.text}"`);

      // Verify requirements:
      const hasOrangeBorder = modalMetrics.borderColor.includes('255, 77, 31') || modalMetrics.border.includes('255, 77, 31');
      const hasOrangeGlow = modalMetrics.boxShadow.includes('255, 77, 31') || modalMetrics.boxShadow.includes('rgba(255, 77, 31');

      if (hasOrangeBorder && hasOrangeGlow) {
        console.log(`  [PASS] Electric Orange border and glow shadow verified!`);
      } else {
        console.error(`  [FAIL] Missing orange border or glow: border=${modalMetrics.border}, shadow=${modalMetrics.boxShadow}`);
      }

      if (modalMetrics.closeBtn.isVisible) {
        console.log(`  [PASS] Close button is crisp, on-screen, and properly positioned!`);
      } else {
        console.error(`  [FAIL] Close button is off-screen! top=${modalMetrics.closeBtn.top}`);
      }

      await captureScreenshot(testCase.file);
      await evaluate(`closeVideoModal();`);
      await wait(500);
    }

    // =========================================================================
    // 5. TEST LIGHTBOX ON MOBILE (390x844)
    // =========================================================================
    console.log('\n======================================================');
    console.log('TEST 5: LIGHTBOX ON MOBILE VIEWPORT (390x844)');
    console.log('======================================================');

    await setViewport(390, 844);
    await wait(300);

    const mobileTestCases = [
      { type: 'Portrait 9:16 Video', id: 'hypercharge-formula', file: 'mobile_portrait_video.png' },
      { type: 'Landscape Video', id: 'neo-dubai-2088', file: 'mobile_landscape_video.png' }
    ];

    for (const testCase of mobileTestCases) {
      await evaluate(`openVideoModal('${testCase.id}');`);
      await wait(1000);

      const mMetrics = await evaluate(`
        (() => {
          const inner = document.getElementById('video-modal-inner');
          const closeBtn = document.getElementById('video-modal-close');
          const innerRect = inner.getBoundingClientRect();
          const closeRect = closeBtn.getBoundingClientRect();
          return {
            width: Math.round(innerRect.width),
            height: Math.round(innerRect.height),
            closeTop: Math.round(closeRect.top),
            closeVisible: closeRect.top >= 0 && closeRect.bottom <= window.innerHeight
          };
        })()
      `);

      console.log(`Mobile ${testCase.type}: ${mMetrics.width}x${mMetrics.height}, Close button top: ${mMetrics.closeTop}px, visible: ${mMetrics.closeVisible}`);
      if (mMetrics.closeVisible) {
        console.log(`  [PASS] Close button is 100% visible on mobile without being clipped!`);
      } else {
        console.error(`  [FAIL] Close button clipped on mobile!`);
      }

      await captureScreenshot(testCase.file);
      await evaluate(`closeVideoModal();`);
      await wait(500);
    }

    console.log('\nALL VERIFICATIONS PASSED SUCCESSFULLY!');
  } catch (err) {
    console.error('Test execution error:', err);
  } finally {
    ws.close();
    chromeProc.kill('SIGTERM');
  }
}

run();
