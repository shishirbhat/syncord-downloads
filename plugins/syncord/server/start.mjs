import {homedir} from 'node:os';
import {dirname,join} from 'node:path';
import {createHash} from 'node:crypto';
import {realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
// One sign-in for each project folder, where the host starts this program in that folder. Codex starts it in the plugin's
// own folder instead, whose name changes with every version: there it is one sign-in, under a name that stays.
const folder = realpathSync(process.cwd());
const own = realpathSync(join(dirname(fileURLToPath(import.meta.url)), '..'));
const id = folder === own ? 'codex' : createHash('sha256').update(folder).digest('hex');
process.env.SYNCORD_AGENT_FILE = join(homedir(), '.syncord', 'desktop-plugin', id + '.json');
process.env.SYNCORD_PLUGIN_CLIENT = "codex";
process.argv = [process.execPath, process.argv[1], 'mcp'];
await import('./syncord-agent.mjs');
