#!/usr/bin/env python3
"""Verify the hosted-migration package: config parses, collections match the
content files, assets exist, no invented prices/testimonials, no Italy/CS
mention on the site itself, and the brief form is wired to Web3Forms.
Run: python3 scripts/verify.py

Scope note: README.md and this script may *name* the rules (e.g. "no Italy
mention") and the Web3Forms step — the forbidden-content scan below
therefore only applies to the files visitors actually see: index.html,
js/content.js, content/*.json and admin/config.yml.
"""
import json, os, re, sys

try:
    import yaml
except ImportError:
    yaml = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errors = []

def check(cond, msg):
    if not cond:
        errors.append(msg)

def load_json(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return json.load(f)

def site_text():
    """Text of the files visitors see."""
    out = {}
    for rel in ["index.html", "js/content.js", "admin/config.yml",
                "content/site.json", "content/projects.json", "content/clients.json",
                "content/services.json", "content/faq.json"]:
        with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
            out[rel] = f.read()
    return out

# 1. config parses and collections map to real files
if yaml is None:
    print("SKIP yaml check (pyyaml not installed)")
else:
    cfg = yaml.safe_load(open(os.path.join(ROOT, "admin/config.yml"), encoding="utf-8"))
    check(cfg["backend"]["repo"] == "lukeleslie-stack/luke-portfolio", "config repo mismatch")
    check(cfg["backend"]["branch"] == "main", "config branch mismatch")
    files = set()
    for col in cfg["collections"]:
        for f in col.get("files", []):
            files.add(f["file"])
    for rel in ["content/site.json", "content/projects.json", "content/clients.json",
                "content/services.json", "content/faq.json"]:
        check(rel in files, f"config has no collection for {rel}")
        check(os.path.exists(os.path.join(ROOT, rel)), f"missing content file {rel}")
    names = [c["name"] for c in cfg["collections"]]
    for n in ["site", "projects", "clients", "services", "faq"]:
        check(n in names, f"missing collection {n}")

# 2. content parses and matches the live site
projects = load_json("content/projects.json")["projects"]
check(len(projects) == 4, f"expected 4 projects, got {len(projects)}")
check([p["id"] for p in projects] == ["aura", "vitalora", "north", "verde"], "project ids/order wrong")
for p in projects:
    for k in ["title", "tag", "img", "alt", "short", "role", "scope", "year", "cat",
              "problem", "approach", "result"]:
        check(k in p and p[k], f"project {p.get('id')} missing {k}")
    check(os.path.exists(os.path.join(ROOT, p["img"])), f"project image missing: {p['img']}")
    for t in p.get("thumbs", []) + ([p["extraImg"]] if p.get("extraImg") else []):
        check(os.path.exists(os.path.join(ROOT, t)), f"project image missing: {t}")
clients = load_json("content/clients.json")["clients"]
check(len(clients) == 3, "expected 3 client slots")
check(clients[0]["name"].startswith("Stars of David"), "first client should be Stars of David")
check(clients[1]["name"].startswith("Christian Hospital Quetta"), "second client should be CHQ")
services = load_json("content/services.json")["services"]
check(len(services) == 4, "expected 4 services")
for s in services:
    check(s.get("price", "") == "", f"price invented for {s['name']!r}: {s.get('price')!r}")
faq = load_json("content/faq.json")["faqs"]
check(len(faq) == 6, f"expected 6 FAQs, got {len(faq)}")
site = load_json("content/site.json")
check(len(site["stats"]) == 4, "expected 4 stats")

# 3. forbidden content on the site itself (not in README/docs)
texts = site_text()
for pat in [r"Italy", r"Computer Science", r"studying abroad", r"testimonial"]:
    hits = [rel for rel, t in texts.items() if re.search(pat, t, re.I)]
    check(not hits, f"forbidden pattern {pat!r} on the site in {hits}")

# 3b. brief form wired to Web3Forms (access key is a public client-side key)
check("https://api.web3forms.com/submit" in texts["index.html"],
      "index.html missing the Web3Forms endpoint")
check('name="access_key" value="fc671524-fd76-406f-93db-46b02fb99c13"' in texts["index.html"],
      "index.html missing the Web3Forms access key")
check('name="subject" value="New project brief' in texts["index.html"],
      "index.html missing the hidden subject field")
check('name="botcheck"' in texts["index.html"], "index.html missing the honeypot field")
for mapped in ["project_type", "timeline"]:
    check(mapped in texts["index.html"], f"index.html missing mapped field {mapped!r}")
check("Brief sent" in texts["index.html"], "index.html missing the success message")
check("mailto:" not in texts["index.html"], "index.html still has the old mailto behaviour")

# 4. brief form keeps the copy-brief fallback, and assets exist
check("copyBtn" in texts["index.html"], "index.html lost the copy-brief button")
for a in ["assets/l-logo.svg", "assets/aura-lineup.jpg", "assets/aura-yuzu.jpg",
          "assets/aura-berry.jpg", "assets/aura-mango.jpg", "assets/vitalora-hero.jpg",
          "assets/vitalora-trio.jpg", "assets/north-ad.jpg", "assets/north-cream-can.jpg",
          "assets/verde-brochure.jpg"]:
    check(os.path.exists(os.path.join(ROOT, a)) and os.path.getsize(os.path.join(ROOT, a)) > 1000,
          f"asset missing/small: {a}")
check(os.path.exists(os.path.join(ROOT, "admin/index.html")), "admin/index.html missing")
check(os.path.exists(os.path.join(ROOT, "README.md")), "README.md missing")

print(f"verify: {len(errors)} error(s)")
for e in errors:
    print("  FAIL:", e)
sys.exit(1 if errors else 0)
