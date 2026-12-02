const { spawn } = require('child_process');
const http = require('http');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function run() {
  const cdpPort = 9255;
  const proc = spawn(chromePath, [
    '--remote-debugging-port=' + cdpPort,
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\WORKS\\RINSHAN\\my websites\\portfolio\\scratch\\cdp_nav'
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

    const widths = [1920, 1440, 1024, 768, 360];

    for (const w of widths) {
      console.log(`\n======================================================`);
      console.log(`INSPECTING AT VIEWPORT WIDTH: ${w}px`);
      console.log(`======================================================`);

      await call('Emulation.setDeviceMetricsOverride', {
        width: w,
        height: 1080,
        deviceScaleFactor: 1,
        mobile: w <= 768
      });

      await call('Page.navigate', { url: 'http://localhost:3000/index.html' });
      await new Promise(r => setTimeout(r, 2000));

      const info = await call('Runtime.evaluate', {
        expression: `
          (() => {
            const header = document.querySelector('header.site-header');
            const container = document.querySelector('.header-container');
            const brand = document.querySelector('.header-brand');
            const brandSvg = document.querySelector('.header-brand svg');
            const navLinks = document.querySelector('.nav-links');
            const firstLink = document.querySelector('.nav-link');
            const ctaBtn = document.querySelector('.header-cta') || document.querySelector('.header-container .btn-primary') || document.querySelector('.header-container a[href*="contact"]');
            const heroWrap = document.querySelector('.hero-content-wrap') || document.querySelector('.hero-section .container') || document.querySelector('.hero-section');
            const heroHeadline = document.querySelector('.hero-headline') || document.querySelector('.hero-title') || document.querySelector('h1');

            function getBox(el) {
              if (!el) return null;
              const r = el.getBoundingClientRect();
              const s = window.getComputedStyle(el);
              return {
                tag: el.tagName,
                class: el.className,
                rect: { left: r.left, right: r.right, top: r.top, width: r.width, height: r.height },
                computed: {
                  position: s.position,
                  left: s.left,
                  right: s.right,
                  top: s.top,
                  width: s.width,
                  maxWidth: s.maxWidth,
                  minWidth: s.minWidth,
                  marginLeft: s.marginLeft,
                  marginRight: s.marginRight,
                  paddingLeft: s.paddingLeft,
                  paddingRight: s.paddingRight,
                  display: s.display,
                  justifyContent: s.justifyContent,
                  gap: s.gap
                }
              };
            }

            let distBrandToFirstLink = null;
            if (brand && firstLink) {
              const brandRect = brand.getBoundingClientRect();
              const linkRect = firstLink.getBoundingClientRect();
              distBrandToFirstLink = linkRect.left - brandRect.right;
            }

            return {
              viewportWidth: window.innerWidth,
              header: getBox(header),
              container: getBox(container),
              brand: getBox(brand),
              brandSvg: brandSvg ? {
                viewBox: brandSvg.getAttribute('viewBox'),
                width: brandSvg.getAttribute('width'),
                height: brandSvg.getAttribute('height'),
                rect: brandSvg.getBoundingClientRect()
              } : null,
              navLinks: getBox(navLinks),
              firstLink: getBox(firstLink),
              ctaBtn: getBox(ctaBtn),
              heroWrap: getBox(heroWrap),
              heroHeadline: getBox(heroHeadline),
              distBrandToFirstLink
            };
          })()
        `,
        returnByValue: true
      });

      console.log(JSON.stringify(info.result.value, null, 2));
    }

    ws.close();
  } catch (err) {
    console.error('Error during inspection:', err);
  } finally {
    proc.kill();
  }
}

run();
