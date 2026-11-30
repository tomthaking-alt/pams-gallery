"""A test copy of the built page for the local server (http://localhost:8794/lab/dbg.html).
usage: python3 dbgify.py <index.html> <dbg.html>
The world already offers window.__world for tests (state, go, set, draw, info); the test copy only adds a way to freeze the
picture (window.__freeze = true), so screenshots of a moving world come out the same every time."""
import sys
s = open(sys.argv[1]).read()
a = "function frame(time){requestAnimationFrame(frame);"
assert s.count(a) == 1
s = s.replace(a, a + "if(window.__freeze)return;")
open(sys.argv[2], 'w').write(s)
