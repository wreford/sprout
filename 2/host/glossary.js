// The one glossary: each acronym a page shows bare, with its full term for the hover (CLAUDE.md: acronyms first, the
// full term from one glossary). 2.0's copy of 1.0's (workspace/apps.js, GLOSSARY), made 18DEC2026 (decision 105), with AWP.
export const GLOSSARY = {
  RFI: 'request for information', CWA: 'construction work area', CWP: 'construction work package', EWP: 'engineering work package',
  PWP: 'procurement work package', IWP: 'installation work package', WBS: 'work breakdown structure', CO: 'change order',
  PCO: 'potential change order', PO: 'purchase order', SOP: 'standard operating procedure', AWP: 'advanced work packaging',
  // the apps' own names, each a backronym (decision 149), and the lab's two to come
  CORE: 'Common Official Record Environment', SITE: 'Schedule In The Environment', PATH: 'Predicting All The Holdups', TODAY: 'The One Daily Agenda, Yours',
  SCOPE: 'Structured Cost Outline of Project Elements', PACK: 'Packages Assembled, Constraints Known', TRACE: 'Trail of Records, Approvals, Changes and Evidence',
  ROUNDS: 'Real Observations, Up close, Not Desk Summaries', PROCS: 'Programmable Rules Of Controlled Steps',
  // terms the procedures use and cite (PROCS shows them)
  ITP: 'inspection and test plan', NCR: 'nonconformance report', OAC: 'owner, architect and contractor meeting', TBD: 'to be determined',
  CCDC: 'Canadian Construction Documents Committee', GC: 'general condition', ISO: 'International Organization for Standardization',
  OPSS: 'Ontario Provincial Standard Specification', CSA: 'Canadian Standards Association', OBC: 'Ontario Building Code',
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// an acronym as a page shows it: bare, its full term on hover; a plural adds an s to both
export const abbr = (term, plural = false) => GLOSSARY[term] ? `<abbr title="${esc(GLOSSARY[term] + (plural ? 's' : ''))}">${term}${plural ? 's' : ''}</abbr>` : esc(term);
// every <abbr> on a page that has no title yet gets its full term
export const titled = (root = document) => { for (const a of root.querySelectorAll('abbr:not([title])')) { const t = a.textContent.replace(/s$/, ''), full = GLOSSARY[a.textContent] ?? GLOSSARY[t]; if (full) a.title = GLOSSARY[a.textContent] ? full : full + 's' } };
