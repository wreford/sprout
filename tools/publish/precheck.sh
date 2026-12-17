#!/bin/bash
# precheck.sh <commit> [--only words]... [--all] [--dry]: run before vp.sh, so a conflict or a broken check shows in
# minutes, not after a full run. In a scratch copy of its own: take the branch as it is on GitHub now, merge <commit>
# into it, rebuild the generated files as vp.sh does, and run only the parts of test.cjs the merge touches. Pushes
# nothing and takes no lock; vp.sh is unchanged and still does the real publish.
#   the parts it runs: those holding a line of test.cjs the merge changed (--at), and those naming a changed file
#   (--only org-chart.html); plus any --only given here. --all runs the whole suite. --dry stops before the build
#   and the tests, and says what it would run.
# Set these for the session (copy this file to the session's scratchpad first, as with vp.sh):
S=${S:-/tmp/taskiap-precheck}           # a scratch folder of its own: the copy and the test log (not vp.sh's)
R=${R:-/home/user/sprout}               # the repository
B=${B:?set B to the working branch}     # the session's working branch
P=${P:-8896}                            # the port it serves on (vp.sh uses 8895)
SHA=$(git -C $R rev-parse "$1^{commit}") || exit 1; shift
ONLY=(); ALL=; DRY=
while [ $# -gt 0 ]; do case "$1" in --only) ONLY+=(--only "$2"); shift 2;; --all) ALL=1; shift;; --dry) DRY=1; shift;; *) echo "precheck.sh: no option $1"; exit 2;; esac; done
mkdir -p $S
[ -d $S/copy/.git ] || git clone -q $R $S/copy
G="git -C $S/copy"
for i in 1 2 3 4; do git -C $R fetch -q origin $B && break; sleep $((i*2)); done
$G fetch -q $R "+refs/remotes/origin/$B:refs/remotes/live" || { echo "could not fetch the branch"; exit 1; }
$G fetch -q $R "$SHA" 2>/dev/null || $G fetch -q $R
$G checkout -q -f --detach live || exit 1
if $G merge-base --is-ancestor $SHA HEAD; then echo "$($G log --format=%h -1 $SHA) is already on the branch: nothing to merge"
elif ! $G -c user.name=precheck -c user.email=precheck@localhost merge -q --no-edit -m "precheck" $SHA >/dev/null 2>&1; then
  echo "MERGE CONFLICT: $(git -C $R log --format='%h %s' -1 $SHA) with origin/$B ($($G log --format=%h -1 live)), in:"
  $G diff --name-only --diff-filter=U | sed 's/^/  /'; $G merge --abort 2>/dev/null
  echo "merge origin/$B into your work, resolve, commit, and run precheck.sh again"; exit 1
else echo "merged cleanly: $(git -C $R log --format='%h %s' -1 $SHA) onto origin/$B ($($G log --format=%h -1 live))"; fi
# what the merge brings onto the branch, and the parts of test.cjs that cover it
CHANGED=$($G diff --name-only live HEAD)
PICK=("${ONLY[@]}")
for f in $CHANGED; do case "$f" in
  parametricIDE/test.cjs) for n in $($G diff -U0 live HEAD -- $f | sed -n 's/^@@ .*+\([0-9]*\)\(,\([0-9]*\)\)\? @@.*/\1 \3/p' | awk '{c=($2=="")?1:$2; if(c==0)c=1; for(i=0;i<c;i++) print $1+i}'); do PICK+=(--at $n); done;;
  parametricIDE/test-tools.cjs|tools/prerender/*|tools/publish/*) echo "  $f changed: every part can be affected (--all runs them)";;
  *.md|docs/*|notes/*) ;;
  2/apps/*.sp) b=$(basename $f .sp); PICK+=(--only "$b.sp" --only "name=$b" --only "$b.html");;
  *) PICK+=(--only "$(basename $f)");;
esac; done
cd $S/copy/parametricIDE
if [ -n "$ALL" ]; then PICK=(); echo "the whole suite"
elif [ ${#PICK[@]} -eq 0 ]; then echo "nothing the merge changed is named in test.cjs: give --only, or --all"; exit 0
else W=$(node test.cjs --which "${PICK[@]}") || { echo "no part of test.cjs names what changed: give --only, or --all"; exit 0; }; echo "$W" | grep -v '^nothing in test.cjs matches "'; fi
[ -n "$DRY" ] && exit 0
# the generated files follow the merged result, as in vp.sh
ln -sfn $R/tools/offline/node_modules $S/copy/tools/offline/node_modules
(cd $S/copy && NODE_PATH=${NODE_PATH:-/opt/node22/lib/node_modules} node tools/prerender/build.mjs >/dev/null && node tools/home/build.mjs >/dev/null) && (cd $S/copy/tools/offline && node build.mjs >/dev/null) && (cd $S/copy && node tools/source/build.mjs >/dev/null) || { echo "a generated-file build failed"; exit 1; }
rm -f $S/copy/tools/offline/node_modules
python3 -m http.server $P --directory $S/copy > /dev/null 2>&1 & SERVER=$!; trap "kill $SERVER 2>/dev/null" EXIT
for i in $(seq 1 40); do curl -s -o /dev/null http://localhost:$P/parametricIDE/ && break; sleep 0.25; done
export PIDE_URL=http://localhost:$P/parametricIDE/ NODE_PATH=/opt/node22/lib/node_modules
timeout 1500 node test.cjs "${PICK[@]}" > $S/precheck-test.log 2>&1
if tail -3 $S/precheck-test.log | grep -q "all passed"; then echo "checks: $(tail -1 $S/precheck-test.log)"; exit 0; fi
echo "CHECKS FAILED for your $(git -C $R log --format=%h -1 $SHA) merged with the branch (log: $S/precheck-test.log):"
grep -v "^  ok" $S/precheck-test.log | grep -v '^only: ' | tail -30; exit 1
