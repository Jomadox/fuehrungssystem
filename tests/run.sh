#!/bin/sh
# Alle Tests gegen dist/Fuehrungssystem.html (PC 1400x850 und Handy 390x844), 8 parallel. Aufruf: sh tests/run.sh [t_name.js ...]
cd "$(dirname "$0")"; L=${*:-$(ls t_*.js)}; O=$(mktemp -d)
echo $L | tr ' ' '\n' | xargs -P 8 -I{} sh -c "timeout 120 node {} > $O/{}.out 2>&1 || echo {} >> $O/fail"
if [ -s $O/fail ]; then for f in $(cat $O/fail); do echo "FEHLER $f"; grep -m3 -E 'SEITENFEHLER|Error' $O/$f.out; done; echo "Ausgaben: $O"; exit 1; fi
echo "$(echo $L | wc -w) Tests ok"
