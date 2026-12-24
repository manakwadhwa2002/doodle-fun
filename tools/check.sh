#!/bin/sh
# Full check for a shared, busy machine: one browser run at a time, no sleeping, and only once the load has dropped.
# Usage: tools/check.sh            all published games
#        ONLY=<slug> tools/check.sh   one game
cd "$(dirname "$0")/.."
lock="${TMPDIR:-/tmp}/doodle-fun-check.lock"
until mkdir "$lock" 2>/dev/null; do
  old=$(cat "$lock/pid" 2>/dev/null); [ -n "$old" ] && ! kill -0 "$old" 2>/dev/null && rm -rf "$lock"
  sleep 3
done
echo $$ > "$lock/pid"; trap 'rm -rf "$lock"' EXIT INT TERM
n=0; while [ "$(node -p 'Math.round(os.loadavg()[0])')" -gt "$(( $(sysctl -n hw.ncpu 2>/dev/null || nproc) * 5 / 4 ))" ] && [ $n -lt 120 ]; do n=$((n + 1)); sleep 5; done
[ $n -ge 120 ] && { echo "machine still too busy after 10 minutes: not run"; exit 2; }
keep=''; command -v caffeinate >/dev/null && keep='caffeinate -i'
npm run -s build && $keep node tools/e2e.mjs
