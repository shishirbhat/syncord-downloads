import {homedir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {realpathSync} from 'node:fs';
// Separate each working directory from other projects and the standalone agent.
const folder = realpathSync(process.cwd());
const id = createHash('sha256').update(folder).digest('hex');
process.env.SYNCORD_AGENT_FILE = join(homedir(), '.syncord', 'desktop-plugin', id + '.json');
process.argv = [process.execPath, process.argv[1], 'mcp'];
await import('./syncord-agent.mjs');
