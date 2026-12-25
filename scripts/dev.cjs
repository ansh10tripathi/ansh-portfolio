const net = require('node:net');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawn } = require('node:child_process');
const { tmpdir } = require('node:os');

const root = path.resolve(__dirname, '..');
const windows = process.platform === 'win32';
const id = createHash('sha256').update(windows ? root.toLowerCase() : root).digest('hex').slice(0, 20);
// The OS releases the named pipe when the launcher exits, including on Ctrl+C.
const endpoint = windows ? '\\\\.\\pipe\\portfolio-' + id : path.join(tmpdir(), 'portfolio-' + id + '.sock');
const lock = net.createServer(socket => socket.end());
const args = process.argv.slice(2);
const option = args.findIndex(arg => arg === '-p' || arg === '--port');
const port = Number((option >= 0 ? args[option + 1] : args.find(arg => arg.startsWith('--port='))?.slice(7)) ?? process.env.PORT ?? 3000);

function occupied(host) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', error => {
      if (['ECONNREFUSED', 'EAFNOSUPPORT', 'EADDRNOTAVAIL', 'ENETUNREACH'].includes(error.code)) resolve(false);
      else reject(error);
    });
  });
}

function fail(error) {
  if (lock.listening) lock.close();
  console.error(error.message);
  process.exitCode = 1;
}

lock.once('error', error => {
  if (error.code !== 'EADDRINUSE') return fail(error);
  console.log('Portfolio development is already running. Use the URL in the first terminal. No second server started.');
});

lock.listen(endpoint, async () => {
  try {
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid development port.');
    const listeners = await Promise.all(['127.0.0.1', '::1'].map(occupied));
    if (listeners.includes(true)) {
      lock.close();
      console.log(`Port ${port} is in use. Check http://localhost:${port} before restarting. No second server started.`);
      return;
    }
    // Explicit port disables Next's automatic retry on another port.
    if (option < 0 && !args.some(arg => arg.startsWith('--port='))) args.push('--port', String(port));
    const child = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'dev', ...args], {
      cwd: root, stdio: 'inherit'
    });
    child.once('error', fail);
    child.once('exit', code => {
      lock.close();
      process.exitCode = code ?? 0;
    });
    for (const signal of ['SIGINT', 'SIGTERM']) {
      process.once(signal, () => { if (!child.killed) child.kill(signal); });
    }
  } catch (error) {
    fail(error);
  }
});
