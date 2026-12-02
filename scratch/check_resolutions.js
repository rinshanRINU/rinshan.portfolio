const { spawn } = require('child_process');
const http = require('http');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function check() {
  const cdpPort = 9242;
  const proc = spawn(chromePath, ['--remote-debugging-port=' + cdpPort, '--headless=new', '--no-sandbox', '--disable-gpu', '--user-data-dir=C:\\WORKS\\RINSHAN\\my websites\\portfolio\\scratch\\cdp_vids']);
  await new Promise(r => setTimeout(r, 1500));
  const targets = await new Promise(res => http.get('http://127.0.0.1:' + cdpPort + '/json', r => { let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d))); }));
  const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let id = 1;
  const call = (method, params = {}) => new Promise(res => { 
    const cid = id++; 
    ws.addEventListener('message', function h(e) { 
      const m = JSON.parse(e.data); 
      if (m.id === cid) { 
        ws.removeEventListener('message', h); 
        res(m.result); 
      } 
    }); 
    ws.send(JSON.stringify({ id: cid, method, params })); 
  });
  await call('Page.navigate', { url: 'http://localhost:3000/works.html' });
  await new Promise(r => setTimeout(r, 1000));
  
  const res = await call('Runtime.evaluate', {
    expression: `
      (async () => {
        const vids = ['videos/01.mp4', 'videos/02.mp4', 'videos/03.mp4', 'videos/04.mp4', 'videos/05.mp4', 'videos/06.mp4', 'videos/07.mp4', 'videos/08.mp4', 'videos/preview-1.mp4', 'videos/preview-2.mp4', 'videos/preview-4.mp4'];
        return await Promise.all(vids.map(src => new Promise(resolve => {
          const v = document.createElement('video');
          v.src = src;
          v.onloadedmetadata = () => resolve({ src, width: v.videoWidth, height: v.videoHeight, isPortrait: v.videoHeight > v.videoWidth });
          v.onerror = () => resolve({ src, error: true });
          v.load();
        })));
      })()
    `,
    awaitPromise: true,
    returnByValue: true
  });
  console.log(JSON.stringify(res.result.value, null, 2));
  ws.close();
  proc.kill();
}
check();
