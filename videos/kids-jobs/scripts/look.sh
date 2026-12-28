#!/bin/bash
# scripts/look.sh name cols width scene:sec ...  -> out/name.jpg (contact sheet of stills)
o=$1; c=$2; w=$3; shift 3; node scripts/stills.mjs out/l_ "$(IFS=,; echo "$*")" 0.5 2>&1 | grep -iE "error|warn" | head
python3 scripts/sheet.py out/$o.jpg $c $w $(for x in "$@"; do echo out/l_${x/:/_}.png; done)
