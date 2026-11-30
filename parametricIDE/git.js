// Git: what a model's export for git holds, and (later) committing it straight to a repository.
// Today Xtrůd only gives the files and the commit message (Export for git, in the code menu); you commit them.
// The functions below are the shape the GitHub integration will take, so the rest of the app can call them already.

// the commit message for a change: its first line, then why, who and what it did
export function commitMessage(change, model, title) {
  if (!change) return `Update ${title}\n`;
  const lines = [change.what.charAt(0).toUpperCase() + change.what.slice(1), ""];
  if (change.why) lines.push(change.why, "");
  if (change.impact) lines.push(change.impact, "");
  if (change.by) lines.push(`Recorded by ${change.by}${change.onText ? " on " + change.onText : ""}.`);
  return lines.join("\n").trim() + "\n";
}

// ---- not built yet: committing to GitHub. When it is, it will take the same files Export for git makes, a
// repository ("owner/name", private, separate from the public site), a branch and a token kept in the browser, and
// make one commit with the message above. Until then it says so, and the export is the way.
export const github = {
  ready: false,
  async commit(/* { repo, branch, token, files: [{ name, data }], message } */) {
    throw new Error("Committing to GitHub is not built yet: use Export for git and commit the files yourself");
  },
};
