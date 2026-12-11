// The model layer Bloom needs, kept to 1.0's (workspace/ai.js) conventions without loading it: ai.js brings in 1.0's
// workspace and its older Sprout, and nothing under 2/ may load those. The same stored settings (the key and the model
// chosen, under the name CORE's Ask Claude keeps them, so a key saved there works here and the other way round), the
// same pinned SDK from the same CDN, the same picker (each family's newest first), and the browser's own model through
// the Prompt API. The key is sent only to Anthropic's API.
export const SDK_URL = 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.15.0/+esm';
const KEY = 'taskiap.claude';
export const cfg = () => { let c = {}; try { c = JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || '{}') || {} } catch {} return c };
export const saveCfg = c => { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); (c.remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(c)) } catch {} };
const familyOf = name => String(name || '').split(/\s+/).find(w => /^[A-Z][a-z]{2,}$/.test(w) && w !== 'Claude') || String(name || '');
export const modelName = (c = cfg()) => ((c.models || []).find(m => m.id === c.model) || {}).name || c.model || '';
let SDK = null;
export async function client() { const c = cfg(); if (!c.key) throw new Error('Add your API key first.');
  SDK ??= (await import(SDK_URL).catch(() => { throw new Error("The Anthropic SDK couldn't be loaded from cdn.jsdelivr.net. A firewall, an ad blocker or no connection can stop it.") })).default;
  return new SDK({ apiKey: c.key, dangerouslyAllowBrowser: true, maxRetries: 2 }) }
export async function loadModels() { const c = cfg(), cl = await client(), models = []; for await (const m of cl.models.list()) models.push({ id: m.id, name: m.display_name || m.id });
  if (!models.length) throw new Error('Your key has no models listed.'); c.models = models; if (!c.model || !models.some(m => m.id === c.model)) c.model = models[0].id; saveCfg(c) }
export function pickerOptions(c = cfg()) {   // each family's newest first (the list comes newest first), then every other model
  const seen = new Map(); for (const m of c.models || []) { const f = familyOf(m.name); if (!seen.has(f)) seen.set(f, m) }
  const fam = [...seen].map(([family, m]) => ({ ...m, label: `${family} · ${m.name}` })), rest = (c.models || []).filter(m => !fam.some(f => f.id === m.id)).map(m => ({ ...m, label: m.name }));
  return [...fam, ...rest];
}
export const pick = id => { const c = cfg(); c.engine = 'claude'; c.model = id; saveCfg(c) };
export function explain(e) { const s = e?.status, m = e?.message || String(e);
  if (s === 401) return "Anthropic didn't accept that API key. Check it was copied whole (it starts sk-ant-).";
  if (s === 404) return `That model isn't available to your key. Pick another. (${m})`;
  if (s === 429) return 'Too many requests for your key just now. Wait a minute and ask again.';
  if (/fetch|network|connection/i.test(m)) return "Couldn't reach api.anthropic.com from this browser.";
  return m }
export const LM = () => (typeof self !== 'undefined' && (self.LanguageModel || (self.ai && self.ai.languageModel))) || null;
export async function deviceAvailability() { const L = LM(); if (!L) return 'missing'; try { return L.availability ? await L.availability({ expectedOutputs: [{ type: 'text', languages: ['en'] }] }) : 'available' } catch { return 'unavailable' } }
export const DEVICE_SAY = { missing: "This browser has no built-in model. Chrome has one on desktop: use a recent Chrome (and if it still says this, turn on chrome://flags/#prompt-api-for-gemini-nano). The mutagen works anywhere.",
  unavailable: "This browser has a built-in model, but it can't run here: it needs a computer with enough memory and storage, and it isn't offered on phones.",
  downloadable: "The browser's model isn't on this computer yet. It downloads once (a few gigabytes, from the browser's maker) the first time it's asked.", downloading: 'The browser is downloading its model…', available: "The browser's own model is ready. Nothing leaves this computer." };
