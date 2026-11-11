#!/usr/bin/env bash
# Regenerates the generated artboards in ../project, updates the canvas index, then checks links and markup.
set -e
cd "$(dirname "$0")"
PY=python3
"$PY" -c "" 2>/dev/null || PY=python   # Windows installs Python as "python"
"$PY" core.py && "$PY" hub.py && "$PY" points.py && "$PY" errors.py && "$PY" cover.py && "$PY" types_live.py && "$PY" types_concept.py && "$PY" journey.py && "$PY" stages.py && "$PY" admin2.py && "$PY" admin3.py && "$PY" booth.py && "$PY" english.py && "$PY" fonts.py && "$PY" archive.py && "$PY" layout.py && "$PY" verify.py
