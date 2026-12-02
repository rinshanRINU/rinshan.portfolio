const { spawn } = require('child_process');
const http = require('http');

async function test() {
  const cdpPort = 9225;
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--remote-debugging-port=' + cdpPort,
    '--headless=new',
    '--no-sandbox',
    '--disable-extensions',
    '--user-data-dir=C:\\WORKS\\RINSHAN\\my websites\\portfolio\\scratch\\test_vdim'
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

  await call('Page.navigate', { url: 'http://localhost:3000/index.html' });
  await new Promise(r => setTimeout(r, 1000));

  const result = await call('Runtime.evaluate', {
    expression: `
      Promise.all(['preview-1.mp4', 'preview-2.mp4', 'preview-3.mp4', 'preview-4.mp4'].map(src => {
        return new Promise(resolve => {
          const v = document.createElement('video');
          v.preload = 'metadata';
          v.src = 'videos/' + src;
          v.onloadedmetadata = () => resolve({ src, w: v.videoWidth, h: v.videoHeight, aspect: (v.videoWidth / v.videoHeight).toFixed(3) });
          v.onerror = (e) => resolve({ src, err: 'failed' });
        });
      }))
    `,
    awaitPromise: true,
    returnByValue: true
  });
  console.log('Video dimensions:', JSON.stringify(result.result.value, null, 2));

  proc.kill();
  process.exit(0);
}
test().catch(e => { console.error(e); process.exit(1); });
