// Shared by installed clients. No project, account or event data enters this API.
const fs = require('node:fs/promises');
const { homedir } = require('node:os');
const { join } = require('node:path');
const { randomBytes } = require('node:crypto');

// Off in every client until the privacy page on the website describes these reports and Shishir says yes. While it is off
// nothing is written or sent, also for someone who turned reporting on, and the desktop app doesn't offer it.
const OPEN = false;

function createUsage({ open = OPEN, home = homedir(), env = process.env, now = Date.now, send = globalThis.fetch } = {}) {
  const dir = join(home, '.syncord', 'usage');
  const native = ['desktop','claude-code','codex'];
  const clients = [...native, 'vscode','cursor'];
  const next = new Map();
  const pending = new Map();
  // Failed reports in a row, per client: a collector that is away is asked less and less often, not every minute.
  const failures = new Map();
  const flag = client => {
    if (!native.includes(client)) throw Error('Unknown client');
    return join(dir, client + '.enabled');
  };
  async function enabled(client) {
    try { return (await fs.readFile(flag(client),'utf8')) === 'yes'; }
    catch { return false; }
  }
  async function consent(client, value) {
    const path = flag(client);
    await fs.mkdir(dir,{recursive:true,mode:0o700});
    if (value) await fs.writeFile(path,'yes',{mode:0o600});
    else await fs.rm(path,{force:true});
    next.delete(client);
    failures.delete(client);
  }
  async function profile() {
    const path = join(dir,'profile');
    await fs.mkdir(dir,{recursive:true,mode:0o700});
    try { await fs.writeFile(path,randomBytes(16).toString('hex'),{flag:'wx',mode:0o600}); }
    catch (e) { if (e.code !== 'EEXIST') throw e; }
    const id = await fs.readFile(path,'utf8');
    if (!/^[a-f0-9]{32}$/.test(id)) throw Error('Invalid usage profile');
    return id;
  }
  async function allowed(client, editorConsent) {
    if (!open) return false;
    if (env.CI || env.NODE_TEST_CONTEXT || env.NODE_ENV === 'test' || env.NODE_ENV === 'development'
        || env.RELAY_DESKTOP_DATA || env.RELAY_DESKTOP_HIDDEN || env.SYNCORD_INTERNAL
        || env.SYNCORD_DISABLE_ANALYTICS || env.DO_NOT_TRACK === '1') return false;
    try { await fs.lstat(join(dir,'internal')); return false; }
    catch (e) { if (e.code !== 'ENOENT') return false; }
    return native.includes(client) ? enabled(client) : editorConsent?.() === true;
  }
  async function record(client, editorConsent) {
    if (!clients.includes(client) || now() < (next.get(client) || 0)) return;
    if (pending.has(client)) return pending.get(client);
    const attempt = async () => {
      next.set(client,now()+60000);
      if (!await allowed(client, editorConsent)) return;
      const day = Math.floor(now()/86400000);
      const stamp = join(dir,client+'.day');
      const id = await profile();
      const sent = await fs.readFile(stamp,'utf8').catch(() => '');
      if (sent === String(day)) {
        next.set(client,(day+1)*86400000);
        return;
      }
      if (!await allowed(client, editorConsent)) return;
      const response = await send('https://usage.morvek.website/v1/day',{
        method:'POST', redirect:'error', credentials:'omit', referrerPolicy:'no-referrer',
        signal:AbortSignal.timeout(3000), body:JSON.stringify({client,id})
      });
      if (response.status !== 204) throw Error('Not accepted');
      failures.delete(client);
      next.set(client,(day+1)*86400000);
      // Sent: a note that can't be written is no reason to send again.
      await fs.writeFile(stamp,String(day),{mode:0o600}).catch(() => {});
    };
    const task = attempt().catch(() => {
      const n = failures.get(client) || 0;
      failures.set(client,n+1);
      next.set(client,now()+Math.min(60000*2**n,6*3600000));
    }).finally(() => pending.delete(client));
    pending.set(client,task);
    return task;
  }
  return { open, consent, enabled, record };
}
module.exports = { createUsage, ...createUsage() };
