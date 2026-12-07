// In a browser, the stress kit's Node-only imports (node:fs, node:child_process, node:url) come here: nothing in the
// browser's cases calls them.
const no = () => { throw new Error('Node only') };
export const readFileSync = no, writeFileSync = no, existsSync = () => false, spawnSync = no, fileURLToPath = u => String(u);
