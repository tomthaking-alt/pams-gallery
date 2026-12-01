// King George's questions (the server's 'ask'), checked against a pretend AI service so no real key or money is involved.
// usage: node dev/test/george.js     (needs the pretend database: python3 dev/test/mockredis.py 8793, with the demo catalogue saved)
// It checks: the question box is only offered when a key is set; what the AI is sent (the catalogue's facts and the rules, the
// visitor's last few lines, where they stand); that its tags become buttons only for real things; that nothing asked is
// stored; the limits (per visitor and per day); and that every failure comes back as a polite message.
const http = require('http'), path = require('path');
process.env.KV_REST_API_URL = 'http://127.0.0.1:8793'; process.env.KV_REST_API_TOKEN = 'testtoken';
const APP = path.resolve(__dirname, '..', 'out', 'app.js'), PORT = 8795;
let last = null, calls = 0;
const ai = http.createServer((req, res) => { let b = []; req.on('data', c => b.push(c)); req.on('end', () => {
  const body = JSON.parse(Buffer.concat(b).toString() || '{}'); last = { headers: req.headers, body, url: req.url }; calls++;
  const q = JSON.stringify(body.messages || []), send = (code, j) => { res.statusCode = code; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(j)) };
  if (/BROKEN/.test(q)) return send(500, { type: 'error', error: { type: 'api_error', message: 'boom' } });
  if (/OLDMODEL/.test(q) && body.thinking) return send(400, { type: 'error', error: { type: 'invalid_request_error', message: 'thinking: this model does not accept "disabled"' } });
  if (/EMPTY/.test(q)) return send(200, { content: [{ type: 'thinking', thinking: '', signature: 'x' }, { type: 'text', text: ' [[map]] ' }] });
  send(200, { id: 'msg_test', type: 'message', role: 'assistant', stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 10 },
    content: [{ type: 'thinking', thinking: '', signature: 'x' }, { type: 'text', text: 'To my eye, **Violet Garden** is a fine choice, traveller.\n\n[[go:p1]] [[enquire:p1]] [[go:p1]] [[bogus]] [[details:zzz9]] [[map:p1]] [[contact]] [[tour]]' }] });
}) });
function load(env) { Object.keys(env).forEach(k => { if (env[k] == null) delete process.env[k]; else process.env[k] = env[k] }); delete require.cache[APP]; return require(APP) }
let ipn = 0;
function call(app, o) { return new Promise(done => { const req = { method: o.get ? 'GET' : 'POST', headers: { 'x-forwarded-for': o.ip || '10.77.0.' + (++ipn) }, body: o.body || {}, query: o.get || {} };
  const res = { h: {}, code: 200, setHeader(k, v) { this.h[k] = v }, status(c) { this.code = c; return this }, json(j) { done({ s: this.code, j }) }, end(t) { done({ s: this.code, t: String(t || '') }) } }; app(req, res) }) }
async function redis(...c) { const r = await fetch('http://127.0.0.1:8793', { method: 'POST', headers: { Authorization: 'Bearer testtoken', 'Content-Type': 'application/json' }, body: JSON.stringify(c) }); return (await r.json()).result }
function ok(c, m) { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1 }
(async () => {
  await new Promise(r => ai.listen(PORT, '127.0.0.1', r));
  const KEY = 'test-key-not-real', URL = 'http://127.0.0.1:' + PORT + '/v1/messages';
  // ---- no key: the feature is simply not there
  let app = load({ ANTHROPIC_API_KEY: null, GEORGE_TEST_URL: URL, GEORGE_DAILY_MAX: null, GEORGE_MODEL: null });
  let r = await call(app, { get: { cat: '1' } }); ok(r.j && r.j.cfg && r.j.cfg.ai === false, 'no key: the page is told questions are off');
  r = await call(app, { body: { a: 'ask', q: 'What is this painting?' } }); ok(r.s === 503 && r.j.error && calls === 0, 'no key: a question is turned away politely and the AI is never called');
  r = await call(app, { get: { page: 'privacy' } }); ok(/King George’s voice/.test(r.t) && !/Anthropic/.test(r.t), 'no key: the privacy page explains his voice and does not mention an AI service');
  // ---- with a key
  app = load({ ANTHROPIC_API_KEY: KEY });
  r = await call(app, { get: { cat: '1' } }); ok(r.j.cfg.ai === true, 'with a key: the page is told questions are on');
  const cat = r.j.cat, a1 = cat.arts.find(a => a.id === 'p1');
  const secret = 'zebra' + Date.now();
  r = await call(app, { body: { a: 'ask', q: 'Tell me about this one, ' + secret + ' <b>please</b>', at: 'p1', room: 'The Twisting Hall <x>', hist: [{ r: 'a', t: 'stray line' }, { r: 'u', t: 'Hello' }, { r: 'u', t: 'Anyone there?' }, { r: 'a', t: 'Greetings, traveller.' }, { r: 'u', t: 'unanswered' }] } });
  ok(r.s === 200 && r.j.ok && r.j.text === 'To my eye, Violet Garden is a fine choice, traveller.', 'an answer comes back as plain words (no tags, no stars): ' + JSON.stringify(r.j.text));
  ok(JSON.stringify(r.j.acts) === JSON.stringify([{ k: 'go', id: 'p1' }, { k: 'enquire', id: 'p1' }, { k: 'contact' }]), 'tags become buttons only for real paintings and known pages, three at most: ' + JSON.stringify(r.j.acts));
  const B = last.body, H = last.headers;
  ok(last.url === '/v1/messages' && H['x-api-key'] === KEY && H['anthropic-version'] === '2023-06-01', 'the AI service is called the documented way');
  ok(B.model === 'claude-haiku-5-5' && B.max_tokens > 0 && B.thinking && B.thinking.type === 'disabled' && B.output_config.effort === 'low' && !('temperature' in B), 'the quick model is asked for a short answer');
  ok(B.system.indexOf('“' + a1.t + '”') > 0 && /GALLERY FACTS/.test(B.system) && /Never guess/.test(B.system) && /discounts/.test(B.system) && /only a game, with no prize/.test(B.system), 'he is given the catalogue and the rules');
  ok(cat.arts.every(a => B.system.indexOf(a.id + ' | ') >= 0), 'every published painting is in his facts');
  const M = B.messages; ok(M.length === 3 && M[0].role === 'user' && M[0].content === 'Hello\nAnyone there?' && M[1].role === 'assistant' && M[2].role === 'user', 'the conversation so far is tidied into turns: ' + M.map(m => m.role).join(','));
  ok(/<where>The visitor is standing at painting p1, “/.test(M[2].content) && /in The Twisting Hall x\.<\/where>/.test(M[2].content.replace(/\s+/g, ' ')) && M[2].content.indexOf('<b>') < 0 && M[2].content.indexOf(secret) > 0, 'he is told where the visitor stands, and the question is made safe');
  ok((await redis('MOCK.FIND', secret)) === 0, 'nothing the visitor asked is stored');
  ok(+(await redis('GET', 'ai:d:' + new Date().toISOString().slice(0, 10))) >= 1, 'only the day’s count of questions is kept');
  r = await call(app, { body: { a: 'ask', q: 'x' } }); ok(r.s === 400, 'an empty question is refused');
  let c0 = calls; r = await call(app, { body: { a: 'ask', q: 'OLDMODEL please' } }); ok(r.s === 200 && calls === c0 + 2 && !last.body.thinking && !last.body.output_config, 'a model that refuses the quick settings is asked again plainly');
  r = await call(app, { body: { a: 'ask', q: 'BROKEN' } }); ok(r.s === 503 && /try again/.test(r.j.error), 'if the AI service fails, a polite message comes back: ' + r.j.error);
  r = await call(app, { body: { a: 'ask', q: 'EMPTY answer' } }); ok(r.s === 503, 'an answer with no words is treated as a failure');
  r = await call(app, { get: { page: 'privacy' } }); ok(/Anthropic/.test(r.t) && /microphone/.test(r.t) && /does not keep your questions/.test(r.t), 'with a key: the privacy page explains questions, the AI service and the microphone');
  // ---- limits
  let codes = []; for (let i = 0; i < 10; i++) codes.push((await call(app, { ip: '10.88.0.1', body: { a: 'ask', q: 'Question number ' + i } })).s);
  ok(codes.slice(0, 8).every(c => c === 200) && codes[8] === 429 && codes[9] === 429, 'one visitor may ask 8 questions a minute, then is asked to wait: ' + codes.join(','));
  const dk = 'ai:d:' + new Date().toISOString().slice(0, 10), used = +(await redis('GET', dk));
  app = load({ GEORGE_DAILY_MAX: String(used + 2) });
  codes = []; for (let i = 0; i < 4; i++) { r = await call(app, { body: { a: 'ask', q: 'Daily question ' + i } }); codes.push(r.s) }
  ok(codes.join(',') === '200,200,429,429' && /rest his voice/.test(r.j.error), 'the day’s ceiling stops further questions politely: ' + codes.join(',') + ' · ' + r.j.error);
  await redis('SET', dk, String(used));
  // ---- the key never goes anywhere but the AI service
  app = load({ GEORGE_TEST_URL: 'https://example.com/v1/messages', GEORGE_DAILY_MAX: null });
  const src = require('fs').readFileSync(APP, 'utf8');
  ok(/https:\/\/api\.anthropic\.com\/v1\/messages/.test(src) && /\(localhost\|127\\\.0\\\.0\\\.1\)/.test(src), 'a test address is only honoured on this computer; anything else uses the real service');
  ai.close(); console.log(process.exitCode ? '\nFAILED' : '\nall passed');
})().catch(e => { console.error(e); process.exit(1) });
