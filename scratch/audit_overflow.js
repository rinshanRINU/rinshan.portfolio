const { spawn } = require('child_process');
const http = require('http');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function audit() {
  const cdpPort = 9248;
  const proc = spawn(chromePath, [
    '--remote-debugging-port=' + cdpPort,
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\WORKS\\RINSHAN\\my websites\\portfolio\\scratch\\cdp_audit2'
  ]);

  await new Promise(r => setTimeout(r, 1500));

  const targets = await new Promise((res, rej) => {
    http.get('http://127.0.0.1:' + cdpPort + '/json', r => {
      let d = '';
      r.on('data', c => d += c);
      r.on('end', () => res(JSON.parse(d)));
    }).on('error', rej);
  });

  const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const cid = id++;
    const handler = (e) => {
      const m = JSON.parse(e.data);
      if (m.id === cid) {
        ws.removeEventListener('message', handler);
        if (m.error) reject(m.error);
        else resolve(m.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id: cid, method, params }));
  });

  const widths = [360, 390, 430, 768];
  const pages = ['http://localhost:3000/index.html', 'http://localhost:3000/works.html'];

  for (const pageUrl of pages) {
    console.log(`\n======================================================`);
    console.log(`AUDITING PAGE: ${pageUrl}`);
    console.log(`======================================================`);

    for (const w of widths) {
      console.log(`\n--- Viewport Width: ${w}px ---`);
      await call('Emulation.setDeviceMetricsOverride', {
        width: w,
        height: 850,
        deviceScaleFactor: 1,
        mobile: true
      });

      await call('Page.navigate', { url: pageUrl });
      await new Promise(r => setTimeout(r, 2000));

      const res = await call('Runtime.evaluate', {
        expression: `
          (() => {
            const winWidth = window.innerWidth;
            const scrollWidth = document.documentElement.scrollWidth;
            const bodyScrollWidth = document.body.scrollWidth;

            // Check padding symmetry on sections
            const sections = Array.from(document.querySelectorAll('.section-pad')).map(s => {
              const comp = window.getComputedStyle(s);
              return {
                id: s.id || s.className,
                padLeft: comp.paddingLeft,
                padRight: comp.paddingRight,
                equalPadding: comp.paddingLeft === comp.paddingRight
              };
            });

            // Check header width
            const header = document.querySelector('header.site-header');
            const headerRect = header ? header.getBoundingClientRect() : null;

            // Check Timeline widget if on index.html
            const timelineWidget = document.querySelector('.timeline-nle-widget');
            const timelineRect = timelineWidget ? timelineWidget.getBoundingClientRect() : null;
            const timelineTracks = document.querySelector('.timeline-tracks-viewport');
            const timelineTracksScrollable = timelineTracks ? timelineTracks.scrollWidth > timelineTracks.clientWidth : false;

            // Check About section layout if on index.html
            const aboutGrid = document.querySelector('.about-grid');
            const portraitWrap = document.querySelector('.portrait-wrapper');
            const statsGrid = document.querySelector('.stats-grid');
            let aboutDetails = null;
            if (aboutGrid && portraitWrap && statsGrid) {
              const pRect = portraitWrap.getBoundingClientRect();
              const pStyle = window.getComputedStyle(portraitWrap);
              const bioCol = aboutGrid.children[1] ? aboutGrid.children[1].getBoundingClientRect() : null;
              const statsStyle = window.getComputedStyle(statsGrid);
              const tagEl = portraitWrap.querySelector('.absolute.top-4');
              const captionEl = portraitWrap.querySelector('.absolute.bottom-4');
              const tagRect = tagEl ? tagEl.getBoundingClientRect() : null;
              const capRect = captionEl ? captionEl.getBoundingClientRect() : null;
              const tagAndCapOverlap = (tagRect && capRect) ? tagRect.bottom > capRect.top : false;

              aboutDetails = {
                portraitWidth: Math.round(pRect.width),
                portraitHeight: Math.round(pRect.height),
                portraitAspect: (pRect.width / pRect.height).toFixed(2),
                portraitBeforeBio: pRect.top < (bioCol ? bioCol.top : 0),
                statsColumns: statsStyle.gridTemplateColumns.split(' ').length,
                tagAndCapOverlap
              };
            }

            // Check Contact section layout if on index.html
            const contactGrid = document.querySelector('.contact-grid');
            let contactDetails = null;
            if (contactGrid) {
              const col1 = contactGrid.children[0] ? contactGrid.children[0].getBoundingClientRect() : null;
              const col2 = contactGrid.children[1] ? contactGrid.children[1].getBoundingClientRect() : null;
              const formEl = document.querySelector('#inquiry-form');
              const formRect = formEl ? formEl.getBoundingClientRect() : null;
              contactDetails = {
                infoFirst: col1 && col2 ? col1.top < col2.top : false,
                formWidth: formRect ? Math.round(formRect.width) : 0,
                formFits: formRect ? formRect.right <= winWidth : false
              };
            }

            // Check Grid cards column count
            const grid = document.querySelector('.projects-grid');
            let gridColumns = 0;
            if (grid) {
              const cards = Array.from(grid.querySelectorAll('.project-card')).filter(c => c.style.display !== 'none');
              if (cards.length >= 2) {
                const c0 = cards[0].getBoundingClientRect();
                const c1 = cards[1].getBoundingClientRect();
                gridColumns = Math.abs(c0.top - c1.top) < 10 ? 2 : 1;
              } else if (cards.length === 1) {
                gridColumns = 1;
              }
            }

            // Find any overflowing elements
            const overflowing = [];
            document.querySelectorAll('*').forEach(el => {
              const tag = el.tagName.toLowerCase();
              if (['script', 'style', 'head', 'meta', 'link', 'title'].includes(tag)) return;
              const r = el.getBoundingClientRect();
              const s = window.getComputedStyle(el);
              if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') return;
              if (r.right > winWidth + 1 || r.width > winWidth + 1) {
                // Ignore elements inside an intentional scroll container like timeline-tracks-viewport or marquee
                if (el.closest('.timeline-tracks-viewport') || el.closest('.marquee-content') || el.closest('.filter-tabs')) return;
                overflowing.push({
                  selector: tag + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/)[0] : ''),
                  width: Math.round(r.width),
                  right: Math.round(r.right)
                });
              }
            });

            return {
              winWidth,
              scrollWidth,
              bodyScrollWidth,
              hasSidewaysScroll: scrollWidth > winWidth,
              headerWidth: headerRect ? Math.round(headerRect.width) : 0,
              headerFullWidth: headerRect ? Math.round(headerRect.width) === winWidth : false,
              sectionsPaddingEqual: sections.every(s => s.equalPadding),
              timelineFits: timelineRect ? timelineRect.right <= winWidth : true,
              timelineTracksScrollable,
              aboutDetails,
              contactDetails,
              gridColumns,
              overflowingCount: overflowing.length,
              overflowing
            };
          })()
        `,
        returnByValue: true
      });

      const d = res.result.value;
      console.log(`Window Width: ${d.winWidth}px | Page Scroll Width: ${d.scrollWidth}px`);
      console.log(`- Sideways page scroll: ${d.hasSidewaysScroll ? 'YES (OVERFLOW!)' : 'NO (PERFECT)'}`);
      console.log(`- Header spans full width: ${d.headerFullWidth} (${d.headerWidth}px / ${d.winWidth}px)`);
      console.log(`- Section left/right paddings equal: ${d.sectionsPaddingEqual}`);
      if (d.timelineFits !== undefined) {
        console.log(`- Timeline fits screen width: ${d.timelineFits} | Tracks scrollable: ${d.timelineTracksScrollable}`);
      }
      if (d.aboutDetails) {
        console.log(`- About Section: portraitWidth=${d.aboutDetails.portraitWidth}px (aspect ${d.aboutDetails.portraitAspect}), portraitFirst=${d.aboutDetails.portraitBeforeBio}, statsColumns=${d.aboutDetails.statsColumns}, overlap=${d.aboutDetails.tagAndCapOverlap}`);
      }
      if (d.contactDetails) {
        console.log(`- Contact Section: infoFirst=${d.contactDetails.infoFirst}, formFits=${d.contactDetails.formFits} (${d.contactDetails.formWidth}px)`);
      }
      if (d.gridColumns) {
        console.log(`- Work Grid: ${d.gridColumns} column(s)`);
      }
      if (d.overflowingCount > 0) {
        console.error(`  [FAIL] Overflowing elements (${d.overflowingCount}):`, d.overflowing);
      } else {
        console.log(`  [PASS] Zero overflowing elements!`);
      }
    }
  }

  // Also check Tablet (820px) and Desktop (1440px)
  console.log(`\n======================================================`);
  console.log(`TABLET (820px) & DESKTOP (1440px) VERIFICATION`);
  console.log(`======================================================`);

  for (const w of [820, 1440]) {
    await call('Emulation.setDeviceMetricsOverride', {
      width: w,
      height: 900,
      deviceScaleFactor: 1,
      mobile: w < 768
    });
    await call('Page.navigate', { url: 'http://localhost:3000/index.html' });
    await new Promise(r => setTimeout(r, 1500));

    const check = await call('Runtime.evaluate', {
      expression: `
        (() => {
          const grid = document.querySelector('#work .projects-grid');
          const cards = Array.from(grid.querySelectorAll('.project-card')).filter(c => c.style.display !== 'none');
          const c0 = cards[0].getBoundingClientRect();
          const c1 = cards[1].getBoundingClientRect();
          const isTwoCols = Math.abs(c0.top - c1.top) < 10;
          return {
            viewport: window.innerWidth,
            gridColumns: isTwoCols ? 2 : 1,
            c0Width: Math.round(c0.width),
            c1Width: Math.round(c1.width),
            c0ColSpan: window.getComputedStyle(cards[0]).gridColumn,
            c1ColSpan: window.getComputedStyle(cards[1]).gridColumn
          };
        })()
      `,
      returnByValue: true
    });
    console.log(`Viewport ${w}px:`, check.result.value);
  }

  ws.close();
  proc.kill();
}

audit();
