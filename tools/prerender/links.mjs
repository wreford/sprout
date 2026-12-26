// A generic app link with extra parameters is a scoped route, not a fixed
// snapshot. Only change an exact, unscoped self-link; leave queries and
// fragments (including HTML-escaped ampersands) intact.
export function rewriteUnscopedSelfLinks(html, name) {
  if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error("Invalid app name");
  return html.replace(
    /(<a\b[^>]*?\bhref\s*=\s*)(["'])([^"']*)\2/gi,
    (all, lead, quote, href) => {
      const match = new RegExp(`^(.*\\/)app\\.html\\?name=${name}$`).exec(href);
      if (!match || !["/2/apps/", "./", ""].includes(match[1])) return all;
      return lead + quote + match[1] + name + ".html" + quote;
    }
  );
}
