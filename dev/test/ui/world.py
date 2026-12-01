"""The walk-around world, tested in a real (headless) browser on a computer-sized and a phone-sized screen.
usage: python3 dev/test/ui/world.py            (needs the local site running: see CLAUDE.md, 'Build, test, publish')
It checks: the world opens and Begin starts it; King George's welcome to the realm; walking with the keys and the joystick,
dragging to look, clicking the floor (and that the mouse wheel no longer walks); the Map; Walk for me; next and previous; the
price bar and a painting's details (E opens them); that paintings hang without frames; the showcase when you walk past a
painting (and that visitors who ask for less motion are never taken over); King George's menu, his voice button and his
question box (offered only when the server has an AI key: start the local site with the pretend AI, dev/test/mockai.js, to
check a question and its answer); 'View on your wall' still builds a 3D frame; a shared link walks to its painting; and a
browser without 3D graphics gets the simple list of works instead.
Screenshots go to dev/out/shots/world_*.png. It takes a few minutes: the browser draws the 3D without a graphics card."""
import os, sys, time, json
from playwright.sync_api import sync_playwright

SH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'out', 'shots') + '/'
os.makedirs(SH, exist_ok=True)
URL = 'http://localhost:8794/lab/dbg.html?q=low'
GL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
fails = []


def check(name, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + name + (' | ' + str(extra) if extra and not ok else ''))
    if not ok:
        fails.append(name)


def open_page(b, phone=False, hash_='', init="try{localStorage.setItem('pgFilm','1')}catch(e){}", reduced=True):
    kw = dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True) if phone else dict(viewport={'width': 1280, 'height': 800})
    ctx = b.new_context(reduced_motion='reduce' if reduced else 'no-preference', **kw)   # reduced motion: walks arrive at once, so the test needn't wait for them
    ctx.add_init_script(init)
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto(URL + hash_, wait_until='commit')
    return pg, errs


def wait_for(pg, js, secs=240):
    t0 = time.time()
    while time.time() - t0 < secs:
        try:
            if pg.evaluate(js):
                return True
        except Exception:
            pass
        time.sleep(.4)
    return False


def state(pg):
    return json.loads(pg.evaluate('JSON.stringify(__world.state())'))


def run(b, phone):
    T = 'phone' if phone else 'desktop'
    pg, errs = open_page(b, phone)
    check(T + ': the world opens', wait_for(pg, "!!window.__world&&document.documentElement.classList.contains('ready')"))
    pg.screenshot(path=SH + 'world_%s_begin.png' % T)
    check(T + ': the picture is drawn at the size of the screen', pg.evaluate("(function(){var c=document.getElementById('gl');return c.width>=innerWidth*.7&&c.height>=innerHeight*.7&&c.width<=innerWidth*3})()"),
          pg.evaluate("document.getElementById('gl').width+'x'+document.getElementById('gl').height"))
    check(T + ': Begin is offered and nothing is walkable before it', pg.evaluate("getComputedStyle(document.getElementById('begin')).visibility==='visible'&&!__world.state().started"))
    pg.click('#begin'); time.sleep(1.5)
    s = state(pg)
    check(T + ': Begin starts the walk', s['started'] and abs(s['z'] + 6) < .2, s)
    check(T + ': King George welcomes a first-time visitor to the realm', wait_for(pg, "document.getElementById('gBub').classList.contains('on')&&/Greetings, traveller/.test(document.getElementById('gTxt').textContent)&&document.body.classList.contains('gIntro')", 12),
          pg.evaluate("document.getElementById('gTxt').textContent"))
    pg.screenshot(path=SH + 'world_%s_welcome.png' % T)
    pg.evaluate("document.querySelector('#gOpts .pri').click()"); time.sleep(1.2)
    check(T + ': his first lesson is how to walk, and he points at the joystick', pg.evaluate("/joystick/.test(document.getElementById('gTxt').textContent)&&!!document.querySelector('#gRing.on,.gRingX.on')"),
          pg.evaluate("document.getElementById('gTxt').textContent"))
    check(T + ': the question box is not offered during the welcome', pg.evaluate("document.getElementById('gAsk').hidden"))
    pg.evaluate("document.getElementById('gX').click()"); time.sleep(1.5)
    pg.evaluate("document.getElementById('gX').click()"); wait_for(pg, "!document.getElementById('gBub').classList.contains('on')&&!document.body.classList.contains('gIntro')", 10)   # (and his parting word)
    check(T + ': the joystick is on the screen', pg.evaluate("(function(){var r=document.getElementById('joy').getBoundingClientRect(),c=getComputedStyle(document.getElementById('joy'));return c.visibility==='visible'&&r.width>=96&&r.right<=innerWidth&&r.bottom<=innerHeight})()"))
    pg.evaluate('__world.set({x:0,z:-6,yaw:0,pitch:0})'); z0 = -6
    pg.evaluate("""(function(){var j=document.getElementById('joy'),r=j.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,ev=function(t,dy){j.dispatchEvent(new PointerEvent(t,{pointerId:41,clientX:x,clientY:y+dy,bubbles:true,button:0,pointerType:'touch'}))};
      ev('pointerdown',0);ev('pointermove',-r.height*.33);window.__joyUp=function(){ev('pointerup',-r.height*.33)}})()"""); time.sleep(1.6)
    zj = state(pg)['z']; pg.evaluate('__joyUp()'); time.sleep(.3)
    check(T + ': pushing the joystick up walks forward', zj < z0 - .15 and pg.evaluate('__world.joy.on===false'), zj)
    if not phone:
        z0 = state(pg)['z']
        pg.keyboard.down('w'); time.sleep(2); pg.keyboard.up('w'); time.sleep(.3)
        check(T + ': W walks forward', state(pg)['z'] < z0 - .15, state(pg))
        wait_for(pg, "(function(){var z=__world.me.z;return new Promise(function(r){setTimeout(function(){r(Math.abs(__world.me.z-z)<.001)},400)})})()", 10)   # let the last step settle
        z0 = state(pg)['z']; pg.mouse.move(640, 400); pg.mouse.wheel(0, 600); time.sleep(.8)
        check(T + ': the mouse wheel no longer walks', abs(state(pg)['z'] - z0) < .02, state(pg))
        y0 = state(pg)['yaw']
        pg.keyboard.down('ArrowLeft'); time.sleep(.8); pg.keyboard.up('ArrowLeft')
        check(T + ': the left arrow turns left', state(pg)['yaw'] > y0 + .05, state(pg))
        y0 = state(pg)['yaw']
        pg.mouse.move(640, 400); pg.mouse.down(); pg.mouse.move(520, 400, steps=6); pg.mouse.up()
        check(T + ': dragging looks around', abs(state(pg)['yaw'] - y0) > .05, state(pg))
        pg.evaluate('__world.set({x:0,z:-6,yaw:0,pitch:0})'); z0 = -6
        pg.mouse.click(640, 660); time.sleep(1)
        check(T + ': clicking the floor walks there', state(pg)['z'] < z0 - 1, state(pg))
    else:
        pg.evaluate('__world.set({x:0,z:-6,yaw:0,pitch:0})')
        pg.touchscreen.tap(195, 600); time.sleep(1)
        check(T + ': tapping the floor walks there', state(pg)['z'] < -7, state(pg))
    pg.click('#mapBtn'); time.sleep(.5)
    n = pg.evaluate("document.querySelectorAll('#mapBox .mpb').length")
    check(T + ': the Map lists every room', n == pg.evaluate('__world.SECS.length') and n >= 3, n)
    pg.screenshot(path=SH + 'world_%s_map.png' % T)
    pg.click('#mapBox .mpb:nth-of-type(3)'); time.sleep(1)
    check(T + ': the Map goes to the room chosen', state(pg)['sec'] == 2, state(pg))
    pg.click('#wfm'); time.sleep(1.2)
    s = state(pg)
    check(T + ': Walk for me walks to the first painting', s['auto'] and s['at'] is not None, s)
    check(T + ': the price bar shows at a painting', pg.evaluate("document.getElementById('artBar').classList.contains('on')"))
    pg.screenshot(path=SH + 'world_%s_painting.png' % T)
    check(T + ': at a painting the showcase is on (bars, and its sharper picture asked for)', pg.evaluate("__world.state().show==='at'&&__world.HANGS.some(function(h){return h.k===__world.state().at&&h.T&&(h.T.hi||h.T.hiAsked)})"), state(pg))
    check(T + ': paintings hang without frames', pg.evaluate("__world.HANGS.every(function(h){return h.ow===h.w&&h.oh===h.h})"))
    pg.click('#wfm'); time.sleep(.3)
    check(T + ': pressing it again stops the walk', not state(pg)['auto'])
    at = state(pg)['at']
    pg.click('#artBar .abnext'); time.sleep(1)
    check(T + ': next goes on to another stop', state(pg)['at'] != at or state(pg)['z'] != s['z'], state(pg))
    pg.evaluate('__world.go(%d)' % pg.evaluate("__world.STOPS.findIndex(function(s){return s.art!=null})")); time.sleep(1)
    k = state(pg)['at']
    pg.click('#artBar .abi' if phone else '#artBar .abd'); time.sleep(.6)
    check(T + ': Details opens the painting’s window', pg.evaluate("document.getElementById('dlg').open&&document.getElementById('dt').textContent===ART[%d].t" % k))
    if phone:
        pg.evaluate("$('arBtn').click()"); time.sleep(.5)
        pg.set_input_files('#wallFile', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fixtures') + '/wall_sample.jpg'); time.sleep(2)
        check(T + ': View on your wall builds the frame in 3D', pg.evaluate('W3.on'))
        pg.evaluate("$('wallX').click()"); time.sleep(.3)
    else:
        pg.keyboard.press('Escape'); time.sleep(.3)
        pg.evaluate("if($('dlg').open)$('dlg').close();document.getElementById('gl').focus()"); time.sleep(.2)
        pg.keyboard.press('e'); time.sleep(.6)
        check(T + ': E opens the details of the painting you are at', pg.evaluate("document.getElementById('dlg').open&&document.getElementById('dt').textContent===ART[%d].t" % k))
    pg.evaluate("if($('dlg').open)$('dlg').close()")
    pg.evaluate("document.getElementById('gTab').click()"); time.sleep(1)
    opts = pg.evaluate("[].map.call(document.querySelectorAll('#gOpts button'),function(b){return b.textContent}).join(' / ')")
    check(T + ': King George’s menu offers a tour and the map', 'Take me on a tour' in opts and 'Open the map' in opts, opts)
    if pg.evaluate("!!(window.speechSynthesis&&window.SpeechSynthesisUtterance)"):
        pg.evaluate("document.getElementById('gVoice').click()"); time.sleep(.2)
        check(T + ': his voice can be switched off, and the choice is remembered', pg.evaluate("document.getElementById('gVoice').getAttribute('aria-pressed')==='false'&&localStorage.getItem('georgeVoice')==='0'"))
    ai = pg.evaluate("!!(window.CFG&&CFG.ai)")
    if not ai:
        check(T + ': no AI key on the server: the question box is not offered', pg.evaluate("document.getElementById('gAsk').hidden&&document.getElementById('gAi').hidden"))
    else:
        check(T + ': with an AI key: the question box is offered, with its small print', pg.evaluate("!document.getElementById('gAsk').hidden&&/written by an AI/.test(document.getElementById('gAi').textContent)"))
        pg.evaluate("document.getElementById('gQ').value='What is this painting?';document.getElementById('gSend').click()")
        check(T + ': a question gets an answer, with buttons for what it suggests', wait_for(pg, "/pretend answer/.test(document.getElementById('gTxt').textContent)&&document.querySelectorAll('#gOpts button').length>0", 20),
              pg.evaluate("document.getElementById('gTxt').textContent"))
        pg.screenshot(path=SH + 'world_%s_answer.png' % T)
    check(T + ': no errors on the page', not errs, errs[:3])
    pg.context.close()


with sync_playwright() as p:
    b = p.chromium.launch(args=GL)
    run(b, False)
    run(b, True)
    # a shared link to one painting walks straight to it
    pg, errs = open_page(b, False, '#art-p9')
    ok = wait_for(pg, "!!window.__world&&__world.state().started", 120); time.sleep(2)
    check('shared link: goes to its painting', ok and state(pg)['at'] == pg.evaluate("ART.findIndex(function(a){return a.id==='p9'})"), state(pg) if ok else '')
    pg.context.close()
    # the hall really does twist when motion is allowed (and stays level for visitors who ask for less motion)
    pg, errs = open_page(b, False, init="try{localStorage.setItem('pgFilm','1');localStorage.setItem('georgeIntro','done')}catch(e){}", reduced=False)
    wait_for(pg, "!!window.__world&&document.documentElement.classList.contains('ready')")
    check('the Twisting Hall turns a whole turn', pg.evaluate("__world.twist()>6.2"))
    # the showcase: walk past a painting and the camera turns to it, holds, and lets go on a fresh press of a walking key
    pg.evaluate("__world.begin(true)"); time.sleep(.5)
    h = json.loads(pg.evaluate("JSON.stringify((function(){var h=__world.HANGS.filter(function(q){return !q.soon})[0];return{z:h.z,k:h.k,side:h.side}})())"))
    pg.evaluate("document.getElementById('gl').focus();__world.set({x:0,z:%f,yaw:0,pitch:0})" % (h['z'] + 4)); time.sleep(.3)
    pg.keyboard.down('w')
    took = wait_for(pg, "__world.state().show==='auto'", 40); pg.keyboard.up('w')
    check('walking past a painting: the camera takes over', took, state(pg))
    there = wait_for(pg, "(function(){var s=__world.state();return s.at===%d&&!s.gliding&&s.cine})()" % h['k'], 30)
    s = state(pg)
    check('…and turns to face it, with the bars closed in', there and abs(abs(s['yaw']) - 1.57) < .05, s)
    pg.screenshot(path=SH + 'world_showcase.png'); time.sleep(2.5)
    check('…and holds there while nothing is pressed', state(pg)['show'] == 'auto', state(pg))
    pg.keyboard.down('w')
    gone = wait_for(pg, "__world.state().show===null", 15); time.sleep(1.5); pg.keyboard.up('w')
    s = state(pg)
    check('a fresh press of a walking key lets go, and the view turns back the way you were heading', gone and abs(s['yaw']) < .4 and not s['cine'], s)
    check('no errors on the page (showcase)', not errs, errs[:3])
    pg.context.close()
    pg, errs = open_page(b, False, init="try{localStorage.setItem('pgFilm','1');localStorage.setItem('georgeIntro','done')}catch(e){}")
    wait_for(pg, "!!window.__world&&document.documentElement.classList.contains('ready')")
    check('reduced motion: the hall stays level', pg.evaluate("__world.twist()===0"))
    pg.evaluate("__world.begin(true)"); time.sleep(.5)
    pg.evaluate("document.getElementById('gl').focus();__world.set({x:0,z:%f,yaw:0,pitch:0})" % (h['z'] + 2)); time.sleep(.3)
    pg.keyboard.down('w'); past = wait_for(pg, "__world.me.z<%f" % (h['z'] - 1.5), 40); pg.keyboard.up('w')
    s = state(pg)
    check('reduced motion: walking past a painting never takes the camera over', past and s['show'] is None and abs(s['yaw']) < .01, s)
    pg.context.close()
    b.close()
    # no 3D graphics at all: the simple list of works appears instead
    b = p.chromium.launch(args=['--disable-gpu', '--disable-webgl', '--disable-webgl2', '--disable-3d-apis'])
    pg = b.new_page(viewport={'width': 1280, 'height': 800})
    pg.goto('http://localhost:8794/lab/dbg.html', wait_until='commit')
    check('no 3D: the simple list of works is shown', wait_for(pg, "!document.getElementById('collection').hidden&&!document.getElementById('no3d').hidden", 30))
    check('no 3D: the world’s controls are hidden', pg.evaluate("getComputedStyle(document.getElementById('hud')).display==='none'&&getComputedStyle(document.getElementById('title')).display==='none'"))
    b.close()
print('\n%d failed' % len(fails) if fails else '\nall passed')
sys.exit(1 if fails else 0)
