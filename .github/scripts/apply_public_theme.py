"""Apply a single theme and favicon to every published portfolio page."""
from pathlib import Path
import re
import sys

root = Path(sys.argv[1])
script = '<script src="/assets/site-theme.js?v=20261214"></script>'
style = '<link rel="stylesheet" href="/assets/site-theme.css?v=shared-mast-20261214">'
icon = '<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg?v=20261214">'
button = '<button type="button" data-theme-toggle aria-label="Switch to dark theme">Dark</button>'
pages = [root / "index.html", root / "athlete/index.html", root / "privacy/index.html"]
pages += [p for p in (root / "filmmaker").rglob("index.html") if "v2" not in p.relative_to(root).parts and "_build" not in p.relative_to(root).parts]
count = 0

def filmmaker_header(active, current):
    """The Services masthead is the master for every filmmaker page."""
    destinations = (
        ("/filmmaker/#work", "Work"),
        ("/filmmaker/services/", "Services"),
        ("/filmmaker/about/", "About"),
        ("/filmmaker/contact/", "Contact"),
    )
    links = "".join(
        '<a href="' + href + '"' + (' aria-current="' + current + '"' if label == active else '') + '>' + label + '</a>'
        for href, label in destinations
    )
    return '<header class="mast"><a href="/filmmaker/">BP <span>/ FILMMAKER</span></a><div role="navigation" aria-label="Main navigation">' + links + button + '</div></header>'


for page in pages:
    s = page.read_text(encoding="utf-8")
    relative = page.relative_to(root).as_posix()
    if "location.replace(" in s and 'http-equiv="refresh"' in s:
        continue
    # Standalone pages (such as the unlisted offer page) keep their own header.
    if '<meta name="bp-standalone"' in s:
        continue
    area = "landing" if relative == "index.html" else "athlete" if relative.startswith("athlete/") else "privacy" if relative.startswith("privacy/") else "service" if "/services/" in relative or "/equipment/" in relative else "film"
    s = re.sub(r'<html\b([^>]*)>', lambda m: '<html' + m[1] + ' data-site-area="' + area + '">', s, count=1, flags=re.I)
    s = re.sub(r'<script\b[^>]*src="/filmmaker/js/theme\.js[^"]*"[^>]*>\s*</script>', '', s, flags=re.I)
    s = re.sub(r'<link\b(?=[^>]*\brel=["\'](?:shortcut )?icon["\'])[^>]*>', '', s, flags=re.I)
    if area == "athlete":
        s = re.sub(r'\(function\(\)\{try\{const p=localStorage\.getItem\(\'bp_theme\'\);[^\n]*\n?', '', s, count=1)
        s = re.sub(r'^const btn=document\.getElementById\(\'theme\'\);[^\n]*\n', '', s, flags=re.M)
        s = re.sub(r'^btn\.addEventListener\(\'click\',\(\)=>\{const d=document\.documentElement\.classList\.toggle\(\'dark\'\);[^\n]*\n', '', s, flags=re.M)
        s = re.sub(r'^const mq=matchMedia\(\'\(min-width:1024px\)\'\);[^\n]*\n', '', s, flags=re.M)
        s = re.sub(r'<button\b[^>]*id="theme"[^>]*>[\s\S]*?</button>', button.replace('<button ', '<button class="action" '), s, count=1)
        assert "bp_theme" not in s, "Legacy athlete theme still present"
    elif area == "film":
        nav = re.search(r'<nav class="nav mono"[\s\S]*?</nav>', s)
        assert nav, relative
        active = "About" if "/about/" in relative else "Contact" if "/contact/" in relative else "Work"
        current = "page" if active != "Work" else "location"
        s = s[:nav.start()] + filmmaker_header(active, current) + s[nav.end():]
    elif area == "privacy":
        s = s.replace('</nav>', '<a href="/privacy/" aria-current="page">Privacy</a>' + button + '</nav>', 1)
    elif area == "landing":
        s = s.replace('<main class="wrap">', '<nav class="landing-nav" aria-label="Theme">' + button + '</nav><main class="wrap">', 1)
    elif area == "service":
        mast = re.search(r'<header class="mast">[\s\S]*?</header>', s)
        assert mast, relative
        current = "page" if relative == "filmmaker/services/index.html" else "location"
        s = s[:mast.start()] + filmmaker_header("Services", current) + s[mast.end():]
        s = re.sub(r'/filmmaker/js/studio\.js(?:\?[^"]*)?"', '/filmmaker/js/studio.js?v=universal-20261214"', s)
    s = re.sub(r'<head>', '<head>' + script, s, count=1, flags=re.I)
    s = re.sub(r'</head>', icon + style + '</head>', s, count=1, flags=re.I)
    assert len(re.findall(r'<button\b[^>]*\bdata-theme-toggle\b', s)) == 1, f"Theme button: {relative}"
    assert s.count(script) == 1 and s.count(icon) == 1, relative
    if area in ("film", "service"):
        nav = re.search(r'<(?:nav class="nav mono"|header class="mast")[\s\S]*?</(?:nav|header)>', s)[0]
        assert all('href="' + target + '"' in nav for target in ("/filmmaker/#work", "/filmmaker/services/", "/filmmaker/about/", "/filmmaker/contact/")), relative
        assert nav.count("aria-current=") == 1, relative
        assert nav == filmmaker_header(active if area == "film" else "Services", current), relative
    page.write_text(s, encoding="utf-8")
    count += 1
assert count >= 36, f"Only {count} pages processed"
print(f"Verified theme switch, favicon and primary navigation across {count} public pages.")
