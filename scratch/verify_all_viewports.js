const { spawn } = require('child_process');
const http = require('http');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function verify() {
  const cdpPort = 9260;
  const proc = spawn(chromePath, [
    '--remote-debugging-port=' + cdpPort,
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\WORKS\\RINSHAN\\my websites\\portfolio\\scratch\\cdp_verify'
  ]);

  await new Promise(r => setTimeout(r, 1500));

  try {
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

    const widths = [1920, 1440, 1280, 1024, 768, 430, 360];
    const pages = ['http://localhost:3000/index.html', 'http://localhost:3000/works.html'];

    const summaryReport = [];

    for (const pageUrl of pages) {
      const pageName = pageUrl.split('/').pop();
      console.log(`\n================================================================`);
      console.log(`TESTING PAGE: ${pageName}`);
      console.log(`================================================================`);

      for (const w of widths) {
        await call('Emulation.setDeviceMetricsOverride', {
          width: w,
          height: 1080,
          deviceScaleFactor: 1,
          mobile: w <= 768
        });

        await call('Page.navigate', { url: pageUrl });
        await new Promise(r => setTimeout(r, 1800));

        const metrics = await call('Runtime.evaluate', {
          expression: `
            (() => {
              const winWidth = window.innerWidth;
              const scrollWidth = document.documentElement.scrollWidth;
              const hasOverflow = scrollWidth > winWidth;

              const header = document.querySelector('header.site-header');
              const container = document.querySelector('.header-container');
              const brand = document.querySelector('.header-brand');
              const brandSvg = document.querySelector('.header-brand svg');
              const navLinks = document.querySelector('.nav-links');
              const firstLink = document.querySelector('.nav-link');
              const cta = document.querySelector('.header-container .btn-primary');
              const mobileToggle = document.querySelector('#nav-mobile-toggle');

              // Reference container
              const refWrap = document.querySelector('.hero-content-wrap') || document.querySelector('.section-container');
              const refTitle = document.querySelector('.hero-headline') || document.querySelector('h1');

              const headerRect = header ? header.getBoundingClientRect() : null;
              const containerRect = container ? container.getBoundingClientRect() : null;
              const brandRect = brand ? brand.getBoundingClientRect() : null;
              const navLinksRect = navLinks ? navLinks.getBoundingClientRect() : null;
              const firstLinkRect = firstLink ? firstLink.getBoundingClientRect() : null;
              const ctaRect = cta ? cta.getBoundingClientRect() : null;
              const refWrapRect = refWrap ? refWrap.getBoundingClientRect() : null;
              const refTitleRect = refTitle ? refTitle.getBoundingClientRect() : null;

              // Gap from brand right to first link
              let gapBrandToLink = null;
              if (brandRect && firstLinkRect && window.getComputedStyle(navLinks).display !== 'none') {
                gapBrandToLink = firstLinkRect.left - brandRect.right;
              }

              // Subtitle inside logo box check
              let subtitleInsideLogo = true;
              let subtitleOverflowRight = 0;
              if (brand && brandSvg) {
                const textNodes = Array.from(brandSvg.querySelectorAll('text'));
                const subNode = textNodes.find(t => t.textContent.includes('MULTIMEDIA'));
                if (subNode) {
                  const subBBox = subNode.getBBox();
                  // In SVG viewBox coordinates, check against viewBox or computed
                  // viewBox="0 0 200 48", SVG height 32
                  const scale = 32 / 48;
                  const subPixelRight = (subBBox.x + subBBox.width) * scale;
                  const brandWidth = brand.offsetWidth;
                  if (subPixelRight > brandWidth) {
                    subtitleInsideLogo = false;
                    subtitleOverflowRight = subPixelRight - brandWidth;
                  }
                }
              }

              // Alignment check: Logo left vs Hero / Title left
              const logoLeft = brandRect ? brandRect.left : null;
              const headlineLeft = refTitleRect ? refTitleRect.left : null;
              const refWrapLeft = refWrapRect ? refWrapRect.left : null;

              // Alignment check: CTA right vs refWrap right
              const ctaRight = ctaRect ? ctaRect.right : null;
              const refWrapRight = refWrapRect ? refWrapRect.right : null;

              return {
                winWidth,
                scrollWidth,
                hasOverflow,
                headerSpansFull: headerRect ? Math.abs(headerRect.width - winWidth) < 1 && headerRect.left === 0 : false,
                headerWidth: headerRect ? headerRect.width : null,
                containerLeft: containerRect ? containerRect.left : null,
                containerRight: containerRect ? containerRect.right : null,
                containerWidth: containerRect ? containerRect.width : null,
                logoLeft,
                headlineLeft,
                refWrapLeft,
                ctaRight,
                refWrapRight,
                gapBrandToLink,
                subtitleInsideLogo,
                navLinksVisible: navLinks ? window.getComputedStyle(navLinks).display !== 'none' : false,
                mobileToggleVisible: mobileToggle ? window.getComputedStyle(mobileToggle).display !== 'none' : false
              };
            })()
          `,
          returnByValue: true
        });

        const res = metrics.result.value;
        summaryReport.push({ page: pageName, width: w, ...res });

        console.log(`[${pageName}] ${w}px -> FullWidth Header: ${res.headerSpansFull} (${res.headerWidth}px / ${w}px) | Logo Left: ${res.logoLeft}px | Headline Left: ${res.headlineLeft}px | Gap Brand-Link: ${res.gapBrandToLink !== null ? res.gapBrandToLink.toFixed(1) + 'px' : 'N/A (mobile)'} | Subtitle Inside: ${res.subtitleInsideLogo} | Overflow: ${res.hasOverflow}`);
      }
    }

    // Interactive Test: Scroll sticky behavior & Mobile menu drawer
    console.log(`\n================================================================`);
    console.log(`TESTING INTERACTIVE BEHAVIORS: STICKY HIDE/SHOW ON SCROLL & MOBILE DRAWER`);
    console.log(`================================================================`);

    // 1. Scroll test at 1920px
    await call('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url: 'http://localhost:3000/index.html' });
    await new Promise(r => setTimeout(r, 2000));

    // Scroll down 400px
    await call('Runtime.evaluate', { expression: `window.scrollTo({ top: 500, behavior: 'instant' }); window.dispatchEvent(new Event('scroll'));` });
    await new Promise(r => setTimeout(r, 600));

    const scrollDownState = await call('Runtime.evaluate', {
      expression: `
        (() => {
          const header = document.querySelector('header.site-header');
          const hasNavHidden = header.classList.contains('nav-hidden');
          const rect = header.getBoundingClientRect();
          const progress = document.querySelector('#scroll-progress');
          const progressWidth = progress ? progress.style.width : null;
          return { hasNavHidden, top: rect.top, progressWidth };
        })()
      `,
      returnByValue: true
    });
    console.log('Scroll Down 500px -> Nav Hidden:', scrollDownState.result.value);

    // Scroll up 100px
    await call('Runtime.evaluate', { expression: `window.scrollTo({ top: 300, behavior: 'instant' }); window.dispatchEvent(new Event('scroll'));` });
    await new Promise(r => setTimeout(r, 600));

    const scrollUpState = await call('Runtime.evaluate', {
      expression: `
        (() => {
          const header = document.querySelector('header.site-header');
          const hasNavHidden = header.classList.contains('nav-hidden');
          const rect = header.getBoundingClientRect();
          return { hasNavHidden, top: rect.top };
        })()
      `,
      returnByValue: true
    });
    console.log('Scroll Up 200px -> Nav Restored:', scrollUpState.result.value);

    // 2. Mobile Drawer Test at 390px
    await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await call('Page.navigate', { url: 'http://localhost:3000/index.html' });
    await new Promise(r => setTimeout(r, 2000));

    // Click toggle button
    await call('Runtime.evaluate', {
      expression: `document.querySelector('#nav-mobile-toggle').click();`
    });
    await new Promise(r => setTimeout(r, 500)); // wait for 400ms CSS transition

    const drawerOpen = await call('Runtime.evaluate', {
      expression: `
        (() => {
          const toggle = document.querySelector('#nav-mobile-toggle');
          const drawer = document.querySelector('#mobile-nav-drawer');
          const isOpen = drawer ? drawer.classList.contains('open') : false;
          const isToggleActive = toggle ? toggle.classList.contains('active') : false;
          const drawerStyle = drawer ? window.getComputedStyle(drawer) : null;
          return {
            isOpen,
            isToggleActive,
            visibility: drawerStyle ? drawerStyle.visibility : null,
            opacity: drawerStyle ? drawerStyle.opacity : null
          };
        })()
      `,
      returnByValue: true
    });
    console.log('Mobile Toggle Click -> Drawer Opened:', drawerOpen.result.value);

    // Click toggle button again to close
    await call('Runtime.evaluate', {
      expression: `document.querySelector('#nav-mobile-toggle').click();`
    });
    await new Promise(r => setTimeout(r, 500));

    const drawerClose = await call('Runtime.evaluate', {
      expression: `
        (() => {
          const toggle = document.querySelector('#nav-mobile-toggle');
          const drawer = document.querySelector('#mobile-nav-drawer');
          const isOpen = drawer ? drawer.classList.contains('open') : false;
          const drawerStyle = drawer ? window.getComputedStyle(drawer) : null;
          return {
            isOpen,
            visibility: drawerStyle ? drawerStyle.visibility : null,
            opacity: drawerStyle ? drawerStyle.opacity : null
          };
        })()
      `,
      returnByValue: true
    });
    console.log('Mobile Toggle Click Again -> Drawer Closed:', drawerClose.result.value);

    ws.close();
  } catch (e) {
    console.error('Error during verification:', e);
  } finally {
    proc.kill();
  }
}

verify();
