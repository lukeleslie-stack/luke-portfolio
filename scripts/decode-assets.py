#!/usr/bin/env python3
"""Netlify build step: decode assets-b64/**/*.b64 back to assets/ WebP files.
The GitHub connector only pushes UTF-8 text, so binary WebP assets are stored
base64 encoded in the repo and restored here at deploy time."""
import base64, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
src = root / "assets-b64"
n = 0
for p in sorted(src.rglob("*.b64")):
    rel = p.relative_to(src)
    dest = root / "assets" / rel.with_suffix("")
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(base64.b64decode(p.read_text()))
    n += 1
print(f"decoded {n} assets")
if n == 0:
    sys.exit("no encoded assets found")
