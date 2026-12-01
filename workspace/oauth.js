// Experimental: signing in with OAuth 2.0, from a static page. The authorization code flow with PKCE (RFC 7636) is the
// one a browser app can use without a secret: a random verifier stays in this tab, its SHA-256 goes with the request,
// and the code that comes back is only worth something with the verifier. It works with providers that let a
// single-page app swap the code for a token from the browser (Microsoft Entra ID and Autodesk do, for apps registered
// as single-page apps); providers that insist on a client secret need a server, and the page says which.
// Tokens are kept in this tab only (sessionStorage) and shown, never sent anywhere but the provider.
// (no imports: oauth.html runs this on its own, outside the workspace)
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const toast = t => import("./core.js").then(m => m.toast(t));

export const PRESETS = {
  microsoft: { name: "Microsoft (Entra ID)", authorize: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize", token: "https://login.microsoftonline.com/common/oauth2/v2.0/token", scope: "openid profile email offline_access User.Read", userinfo: "https://graph.microsoft.com/v1.0/me", note: "Register a single-page application in Entra ID with this page's redirect address. Works from the browser." },
  autodesk: { name: "Autodesk Platform Services", authorize: "https://developer.api.autodesk.com/authentication/v2/authorize", token: "https://developer.api.autodesk.com/authentication/v2/token", scope: "openid user-profile:read data:read", userinfo: "https://api.userprofile.autodesk.com/userinfo", note: "Create a single-page application in APS with this page's redirect address." },
  google: { name: "Google", authorize: "https://accounts.google.com/o/oauth2/v2/auth", token: "https://oauth2.googleapis.com/token", scope: "openid profile email", userinfo: "https://openidconnect.googleapis.com/v1/userinfo", note: "Google's web clients want a client secret for the token swap, so this usually stops at the code: shown to make the point." },
  custom: { name: "Another provider", authorize: "", token: "", scope: "openid profile email", userinfo: "", note: "Any OAuth 2.0 provider that supports PKCE for public clients." },
};
const CFG = "taskiap.oauth.config", PEND = "taskiap.oauth.pending", TOK = "taskiap.oauth.token";
const get = (s, k, d) => { try { return JSON.parse(s.getItem(k) || "null") || d; } catch (e) { return d; } };
const put = (s, k, v) => { try { v == null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch (e) {} };
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const random = n => b64url(crypto.getRandomValues(new Uint8Array(n)));
export const redirectUri = () => new URL("oauth.html", location.href.split("#")[0].replace(/[^/]*$/, "")).href;
// an ID token's claims, read (not verified: that's the server's job; this only shows what's in it)
export const claims = jwt => { try { const p = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"); return JSON.parse(decodeURIComponent(escape(atob(p + "===".slice((p.length + 3) % 4))))); } catch (e) { return null; } };

export async function start(c) {
  const verifier = random(48), state = random(16), nonce = random(16), challenge = b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  put(sessionStorage, PEND, { verifier, state, nonce, c, at: Date.now() });
  const u = new URL(c.authorize); Object.entries({ response_type: "code", client_id: c.client, redirect_uri: redirectUri(), scope: c.scope, state, nonce, code_challenge: challenge, code_challenge_method: "S256" }).forEach(([k, v]) => u.searchParams.set(k, v));
  location.href = u.href;
}
// the provider sends the browser back to oauth.html with ?code and ?state: check the state, swap the code for tokens
export async function finish() {
  const q = new URLSearchParams(location.search), p = get(sessionStorage, PEND, null); put(sessionStorage, PEND, null);
  if (q.get("error")) return { error: `${q.get("error")}: ${q.get("error_description") || ""}` };
  if (!p || !q.get("code")) return { error: "No sign-in was waiting in this tab." };
  if (q.get("state") !== p.state) return { error: "The state that came back doesn't match the one sent: refused." };
  try {
    const body = new URLSearchParams({ grant_type: "authorization_code", code: q.get("code"), redirect_uri: redirectUri(), client_id: p.c.client, code_verifier: p.verifier });
    const r = await fetch(p.c.token, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body }), j = await r.json().catch(() => ({}));
    if (!r.ok) return { error: `The token swap was refused (${r.status}): ${j.error_description || j.error || "no reason given"}`, code: true };
    const cl = j.id_token ? claims(j.id_token) : null; if (cl && cl.nonce && cl.nonce !== p.nonce) return { error: "The ID token's nonce doesn't match: refused." };
    put(sessionStorage, TOK, { ...j, provider: p.c.name, userinfo: p.c.userinfo, got: Date.now(), claims: cl }); return { ok: true };
  } catch (e) { return { error: `The token swap couldn't reach the provider from the browser (${e.message}). Providers that don't allow it need a server in between.`, code: true }; }
}

export function oauthApp(host, header) {
  const c = get(localStorage, CFG, { preset: "microsoft", client: "" }), pre = PRESETS[c.preset] || PRESETS.custom, t = get(sessionStorage, TOK, null), last = get(sessionStorage, "taskiap.oauth.result", null);
  const val = k => c[k] != null && c[k] !== "" ? c[k] : pre[k] || "";
  host.innerHTML = header + `<p class="labnote"><b>Experimental.</b> Sign in to another system from this page, with nothing in between: OAuth 2.0's authorization code flow with PKCE, the one a browser app can use without a secret. Tokens stay in this tab and are cleared when it closes.</p>
    ${last && last.error ? `<p class="sopwarn bad">${esc(last.error)}</p>` : ""}
    ${t ? `<section class="panel"><h2>Signed in to ${esc(t.provider)}</h2>
      ${t.claims ? `<p class="labbig"><b>${esc(t.claims.name || t.claims.preferred_username || t.claims.email || t.claims.sub)}</b> <span class="mut">${esc(t.claims.email || t.claims.preferred_username || "")}</span></p>` : ""}
      <div class="tiles small"><div class="tile"><small>Access token</small><b>${t.access_token ? "Yes" : "No"}</b><span>${t.expires_in ? `good for ${Math.max(0, Math.round((t.got + t.expires_in * 1000 - Date.now()) / 60000))} more minutes` : ""}</span></div><div class="tile"><small>Refresh token</small><b>${t.refresh_token ? "Yes" : "No"}</b><span>${esc(t.scope || "")}</span></div><div class="tile"><small>ID token</small><b>${t.id_token ? "Yes" : "No"}</b><span>${t.claims ? `issued by ${esc(t.claims.iss || "")}` : ""}</span></div></div>
      <p class="row">${t.userinfo ? `<button class="btn main" data-me>Ask the provider who I am</button>` : ""}<button class="btn" data-out>Sign out of this page</button></p><pre class="oa-out" data-out-box>${t.claims ? esc(JSON.stringify(t.claims, null, 2)) : ""}</pre>
      <p class="small mut">The ID token's claims, as it says them: read here, not verified. A real app checks the signature on its server before trusting it.</p></section>` : ""}
    <section class="panel"><h2>${t ? "Sign in again" : "Sign in"}</h2><form class="cform" data-cfg>
      <label><span>Provider</span><select name="preset">${Object.entries(PRESETS).map(([k, p]) => `<option value="${k}"${k === c.preset ? " selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>
      <label><span>Client id (from the app you registered)</span><input name="client" value="${esc(c.client || "")}" placeholder="00000000-0000-…" required></label>
      <label class="wide"><span>Authorization address</span><input name="authorize" value="${esc(val("authorize"))}"></label><label class="wide"><span>Token address</span><input name="token" value="${esc(val("token"))}"></label>
      <label class="wide"><span>Scopes</span><input name="scope" value="${esc(val("scope"))}"></label><label class="wide"><span>Who-am-I address (optional)</span><input name="userinfo" value="${esc(val("userinfo"))}"></label>
      <p class="wide small mut">${esc(pre.note)} Redirect address to register: <code>${esc(redirectUri())}</code></p>
      <p class="row wide"><button class="btn main">Sign in with ${esc(pre.name)}</button></p></form></section>
    <details class="panel"><summary><b>How it works</b></summary><ol class="small"><li>A random verifier is made in this tab, and its SHA-256 (the challenge) goes to the provider with your client id.</li><li>You sign in on the provider's own page; it sends the browser back here with a one-time code and the state this page sent.</li><li>This page checks the state, then swaps the code and the verifier for tokens, straight with the provider.</li><li>The tokens live in this tab's session storage. Signing out of this page forgets them; it doesn't sign you out of the provider.</li></ol></details>`;
  const f = host.querySelector("[data-cfg]");
  f.onchange = e => { if (e.target.name === "preset") { localStorage.setItem(CFG, JSON.stringify({ preset: e.target.value, client: f.client.value })); oauthApp(host, header); } };
  f.onsubmit = e => { e.preventDefault(); const fd = new FormData(f), n = Object.fromEntries(fd); n.name = PRESETS[n.preset].name; put(localStorage, CFG, { preset: n.preset, client: n.client });
    if (!/^https:\/\//.test(n.authorize) || !/^https:\/\//.test(n.token)) return toast("The addresses must start with https://"); put(sessionStorage, "taskiap.oauth.result", null); start(n); };
  host.onclick = async e => { const b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-out")) { put(sessionStorage, TOK, null); toast("Signed out of this page"); oauthApp(host, header); }
    if (b.hasAttribute("data-me")) { const box = host.querySelector("[data-out-box]"); try { const r = await fetch(t.userinfo, { headers: { Authorization: `Bearer ${t.access_token}` } }); box.textContent = JSON.stringify(await r.json(), null, 2); } catch (er) { box.textContent = "The provider couldn't be reached from the browser: " + er.message; } } };
}
