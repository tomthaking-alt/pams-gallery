"""Build the gallery page from the master page and the world's code.
usage: python3 mkworld.py <master.html> <world dir> <out.html>
The world (dev/src/world/*.js, joined in name order) goes inside boot3D() in the master page, where the marker /*__WORLD__*/ is,
and three.js is loaded from /lib."""
import sys, os, glob
src, wdir, out = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(src).read()
files = sorted(glob.glob(os.path.join(wdir, '*.js')))
assert files, 'no world files in ' + wdir
world = '\n'.join(open(f).read().rstrip('\n') for f in files) + '\n'
assert '</script' not in world.lower(), 'the world code must not contain a closing script tag'
assert s.count('/*__WORLD__*/') == 1, 'the master page needs exactly one /*__WORLD__*/ marker'
s = s.replace('/*__WORLD__*/', world)
assert s.count('</head>') == 1
s = s.replace('</head>', '<script type="module">import * as T from "/lib/three-r160.module.min.js";window.THREE=T;dispatchEvent(new Event("three-ready"))</script>\n</head>')
open(out, 'w').write(s)
# every script in the page must at least read as JavaScript (a slip in the master page would otherwise only show in a browser)
import re, subprocess, tempfile
for m in re.finditer(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', s, re.S):
    if 'ld+json' in m.group(1): continue
    with tempfile.NamedTemporaryFile('w', suffix='.mjs' if 'module' in m.group(1) else '.js', delete=False) as f: f.write(m.group(2))
    r = subprocess.run(['node', '--check', f.name], capture_output=True, text=True); os.unlink(f.name)
    assert r.returncode == 0, 'a script in the page does not parse:\n' + r.stderr[:600]
print('world: %d files, %d KB' % (len(files), len(world) // 1024))
