const { spawn } = require('child_process');
const http = require('http');

async function test() {
  const cdpPort = 9227;
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--remote-debugging-port=' + cdpPort,
    '--headless=new',
    '--no-sandbox',
    '--disable-extensions',
    '--autoplay-policy=no-user-gesture-required',
    '--user-data-dir=C:\\WORKS\\RINSHAN\\my websites\\portfolio\\scratch\\test_vauto'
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

  await call('Page.navigate', { url: 'http://localhost:3000/works.html' });
  await new Promise(r => setTimeout(r, 1500));

  const result = await call('Runtime.evaluate', {
    expression: `
      new Promise(resolve => {
        const v = document.getElementById('lightbox-video');
        v.onloadedmetadata = () => {
          resolve({
            w: v.videoWidth,
            h: v.videoHeight,
            readyState: v.readyState
          });
        };
        v.src = 'videos/preview-1.mp4';
        v.load();
      })
    `,
    awaitPromise: true,
    returnByValue: true
  });
  console.log('Video loadedmetadata result:', result.result.value);

  proc.kill();
  process.exit(0);
}
test().catch(e => { console.error(e); process.exit(1); });
