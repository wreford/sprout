#!/bin/bash
# vp.sh <commit> [full|quick]: a merge queue for publishing. Under one lock: take the branch as it is on GitHub now,
# merge <commit> into it, rebuild the generated files, run the checks on that exact result, record the performance
# history in it, and push it to the working branch and to main (which publishes taskiap.com). Because the branch only
# moves inside this lock, a passing run is never refused for being out of date. Never push to the branch outside it.
#   full: the whole test suite must print "all passed"
# Set these for the session (copy this file to the session's scratchpad first; don't run it from the repo while editing):
S=${S:-/tmp/taskiap-publish}            # a scratch folder: the lock, the clean copy, the test log
R=${R:-/home/user/sprout}               # the repository
B=${B:?set B to the working branch}     # the session's working branch
TR=${TR:?set TR to the commit trailer lines the session requires}
mkdir -p $S
SHA=$(git -C $R rev-parse "$1^{commit}") || exit 1; MODE=${2:-quick}
exec 9>$S/verify.lock; flock 9
[ -d $S/stable/.git ] || git clone -q $R $S/stable
G="git -C $S/stable"
for i in 1 2 3 4; do git -C $R fetch -q origin $B && break; sleep $((i*2)); done
$G fetch -q $R "+refs/remotes/origin/$B:refs/remotes/live" || { echo "could not fetch the branch"; exit 1; }
$G fetch -q $R "$SHA" 2>/dev/null || $G fetch -q $R
$G checkout -q -f --detach live || exit 1
if $G merge-base --is-ancestor $SHA HEAD; then echo "$($G log --format=%h -1 $SHA) is already on the branch: checking and publishing the branch as it is"
elif ! $G merge -q --no-edit -m "Publish $(git -C $R log --format='%h %s' -1 $SHA)" -m "$TR" $SHA 2>/dev/null; then
  $G merge --abort 2>/dev/null; echo "MERGE CONFLICT: merge origin/$B into your work, resolve, commit, and run vp.sh again"; exit 1; fi
# the generated files follow the merged result (2.0's pages as built, needing Playwright's Chromium; the home page's 1.0 and 2.0 section, the offline copy, then the source viewer's list, which counts its files)
ln -sfn $R/tools/offline/node_modules $S/stable/tools/offline/node_modules
(cd $S/stable && NODE_PATH=${NODE_PATH:-/opt/node22/lib/node_modules} node tools/prerender/build.mjs >/dev/null && node tools/home/build.mjs >/dev/null && node tools/routes/build.mjs >/dev/null) && (cd $S/stable/tools/offline && node build.mjs >/dev/null) && (cd $S/stable && node tools/source/build.mjs >/dev/null) || { echo "a generated-file build failed"; exit 1; }
rm -f $S/stable/tools/offline/node_modules
if [ -n "$($G status --porcelain)" ]; then $G add -A && $G commit -q -m "Generated files follow the merge" -m "$TR"; fi
python3 -m http.server 8895 --directory $S/stable > /dev/null 2>&1 & SERVER=$!; trap "kill $SERVER 2>/dev/null" EXIT
for i in $(seq 1 40); do curl -s -o /dev/null http://localhost:8895/parametricIDE/ && break; sleep 0.25; done
cd $S/stable/parametricIDE
export PIDE_URL=http://localhost:8895/parametricIDE/ NODE_PATH=/opt/node22/lib/node_modules
if [ "$MODE" = full ]; then
  timeout 1500 node test.cjs > $S/verify-test.log 2>&1; tail -3 $S/verify-test.log | grep -q "all passed" || { echo "TESTS FAILED for $(git rev-parse --short HEAD) (your $(git -C $R log --format=%h -1 $SHA) merged with the branch):"; grep -v "^  ok" $S/verify-test.log | tail -15; exit 1; }
  echo "tests: all passed"
fi
timeout 590 node perf.cjs | tail -18
cd $S/stable
if [ -n "$($G status --porcelain parametricIDE/perf/history.json)" ]; then $G add parametricIDE/perf/history.json && $G commit -q -m "Performance history" -m "$TR"; fi
OUT=$($G rev-parse HEAD)
git -C $R fetch -q $S/stable $OUT || { echo "could not bring the result back"; exit 1; }
for i in 1 2 3 4; do git -C $R push -q origin "$OUT:refs/heads/$B" && git -C $R push -q origin "$OUT:refs/heads/main" && { echo "PUSHED up to $(git -C $R log --format='%h %s' -1 $OUT)"; exit 0; }; sleep $((i*2)); done
echo "PUSH FAILED (did someone push to the branch outside vp.sh?)"; exit 1
