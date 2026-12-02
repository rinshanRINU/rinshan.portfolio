const { spawn } = require('child_process');
const http = require('http');

async function test() {
  const cdpPort = 9230;
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--remote-debugging-port=' + cdpPort,
    '--headless=new',
    '--no-sandbox',
    '--disable-extensions',
    '--user-data-dir=C:\\WORKS\\RINSHAN\\my websites\\portfolio\\scratch\\test_hp'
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
  function call(method, params = {}) {
    return new Promise(res => {
      const curId = id++;
      const handler = (evt) => {
        const m = JSON.parse(evt.data);
        if (m.id === curId) {
          ws.removeEventListener('message', handler);
          res(m.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id: curId, method, params }));
    });
  }

  await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await call('Page.navigate', { url: 'http://localhost:3000/index.html' });
  await new Promise(r => setTimeout(r, 2000));

  const result = await call('Runtime.evaluate', {
    expression: `
      (() => {
        const cards = Array.from(document.querySelectorAll('#work .project-card'));
        return cards.map((c, i) => {
          const rect = c.getBoundingClientRect();
          const media = c.querySelector('.project-media-box').getBoundingClientRect();
          const info = c.querySelector('.project-info-bar').getBoundingClientRect();
          return {
            index: i,
            id: c.getAttribute('data-id'),
            top: Math.round(rect.top),
            bottom: Math.round(rect.bottom),
            height: Math.round(rect.height),
            width: Math.round(rect.width),
            mediaH: Math.round(media.height),
            infoH: Math.round(info.height)
          };
        });
      })()
    `,
    returnByValue: true
  });
  console.log('Home page cards:', JSON.stringify(result.result.value, null, 2));

  proc.kill();
  process.exit(0);
}
test().catch(e => { console.error(e); process.exit(1); });
