const { spawn } = require('child_process');
const http = require('http');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function run() {
  const cdpPort = 9256;
  const proc = spawn(chromePath, [
    '--remote-debugging-port=' + cdpPort,
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\WORKS\\RINSHAN\\my websites\\portfolio\\scratch\\cdp_nav2'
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

    await call('Emulation.setDeviceMetricsOverride', {
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false
    });

    await call('Page.navigate', { url: 'http://localhost:3000/index.html' });
    await new Promise(r => setTimeout(r, 2000));

    const info = await call('Runtime.evaluate', {
      expression: `
        (() => {
          const brand = document.querySelector('.header-brand');
          const brandSvg = document.querySelector('.header-brand svg');
          const texts = Array.from(brandSvg.querySelectorAll('text'));
          const textBBoxes = texts.map(t => {
            const bbox = t.getBBox();
            return {
              content: t.textContent,
              x: t.getAttribute('x'),
              y: t.getAttribute('y'),
              bbox: { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height }
            };
          });

          const svgBBox = brandSvg.getBBox();
          const svgRect = brandSvg.getBoundingClientRect();
          const brandRect = brand.getBoundingClientRect();
          const navLinks = document.querySelector('.nav-links');
          const firstLink = document.querySelector('.nav-link');
          const linkRect = firstLink ? firstLink.getBoundingClientRect() : null;

          return {
            brandRect,
            svgRect,
            svgBBox,
            textBBoxes,
            distBrandToLink: linkRect ? linkRect.left - brandRect.right : null,
            distSvgRightToLink: linkRect ? linkRect.left - svgRect.right : null
          };
        })()
      `,
      returnByValue: true
    });

    console.log(JSON.stringify(info.result.value, null, 2));
    ws.close();
  } catch (e) {
    console.error(e);
  } finally {
    proc.kill();
  }
}

run();
