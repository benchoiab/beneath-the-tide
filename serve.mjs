import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { networkInterfaces } from 'node:os';

const useLan = process.argv.includes('--lan');
const port = Number(process.argv.slice(2).find(argument => argument !== '--lan') ?? 8765);
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  console.error('請使用 1024 至 65535 之間嘅連接埠。');
  process.exit(1);
}

const token=process.env.TIDE_LAN_PATH;
if(token&&!/^[0-9a-f]{16}$/.test(token))throw Error('區域網絡路徑格式錯誤');
const prefix = useLan ? `/play/${token||randomBytes(8).toString('hex')}/` : '/';
const files = new Map([
  ['index.html', 'text/html; charset=utf-8'],
  ['styles.css', 'text/css; charset=utf-8'],
  ['voyage.css', 'text/css; charset=utf-8'],
  ['office.css', 'text/css; charset=utf-8'],
  ['surfaces.css','text/css; charset=utf-8'],
  ...['inroom','locale','clues','sound', 'voyage','chapters','scenery', 'office'].map(name => [`${name}.js`, 'text/javascript; charset=utf-8']),
  ...['foley', 'rain'].map(name => [`assets/${name}.mp3`, 'audio/mpeg']),
  ['story.js', 'text/javascript; charset=utf-8'],
  ['progress.js', 'text/javascript; charset=utf-8'],
  ['game.js', 'text/javascript; charset=utf-8'],
  ['assets/icon.png', 'image/png'],
  ...['tide-brush', 'tide-hand'].map(name => [`assets/${name}.woff2`, 'font/woff2']),
  ...['MaShanZheng', 'WenKai'].map(name => [`assets/${name}-OFL.txt`, 'text/plain; charset=utf-8']),
  ...['cover', 'office', 'stairs', 'archive', 'dawn', 'desk', 'window', 'door', 'vault','mail','wash','gate','loop','call','landing','kitchen','sew','bed','deep','pump','hall','secret'].map(name => [`assets/${name}.jpg`, 'image/jpeg']),
]);

const server = createServer(async (request, response) => {
  const path = request.url?.split('?')[0] ?? '';
  const file = path.startsWith(prefix) ? path.slice(prefix.length) || 'index.html' : '';
  const type = files.get(file);
  if (!type || !['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(404).end('Not found');
    return;
  }

  const url = new URL(`Game/${file}`, import.meta.url);
  const details = await stat(url).catch(() => null);
  if (!details?.isFile()) {
    response.writeHead(404).end('Not found');
    return;
  }

  const headers = {
    'Content-Type': type,
    'Content-Length': details.size,
    'Cache-Control': 'no-cache',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
  };

  response.writeHead(200, headers);
  if (request.method === 'HEAD') response.end();
  else createReadStream(url).on('error', () => response.destroy()).pipe(response);
});

server.on('error', error => {
  console.error(error.message);
  process.exit(1);
});
server.listen(port, useLan ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`呢部 Mac  http://127.0.0.1:${port}${prefix}`);
  if (!useLan) return;
  const addresses = Object.values(networkInterfaces()).flat()
    .filter(address => address.family === 'IPv4' && !address.internal);
  for (const address of addresses) console.log(`同一個 Wi-Fi  http://${address.address}:${port}${prefix}`);
});
