// A pretend AI service for trying King George's questions on this computer without a real key or any cost.
// usage: node dev/test/mockai.js &      then start the local site with:
//        ANTHROPIC_API_KEY=test GEORGE_TEST_URL=http://127.0.0.1:8795/v1/messages node dev/test/devserver.js &
// It answers every question with the same line, about whichever painting the visitor is standing at (or the first one).
const http = require('http');
http.createServer((req, res) => { let b = []; req.on('data', c => b.push(c)); req.on('end', () => {
  let body = {}; try { body = JSON.parse(Buffer.concat(b).toString() || '{}') } catch (e) { }
  const msgs = body.messages || [], lastQ = String((msgs[msgs.length - 1] || {}).content || ''), at = /standing at painting ([a-z0-9]+), “([^”]*)”/.exec(lastQ), q = (/<question>([\s\S]*?)<\/question>/.exec(lastQ) || [])[1] || '';
  const id = at ? at[1] : 'p1', name = at ? at[2] : 'the first painting in the Twisting Hall';
  const text = /BROKEN/.test(q) ? null : 'A pretend answer, traveller: you asked “' + q.trim().slice(0, 80) + '”. To my eye, ' + name + ' is well worth a closer look. [[go:' + id + ']] [[enquire:' + id + ']]';
  setTimeout(() => { res.setHeader('content-type', 'application/json'); if (!text) { res.statusCode = 500; res.end(JSON.stringify({ type: 'error', error: { type: 'api_error', message: 'pretend failure' } })); return }
    res.end(JSON.stringify({ id: 'msg_pretend', type: 'message', role: 'assistant', stop_reason: 'end_turn', content: [{ type: 'text', text }], usage: { input_tokens: 1, output_tokens: 1 } })) }, 600);
}) }).listen(8795, '127.0.0.1', () => console.log('Pretend AI: http://127.0.0.1:8795/v1/messages'));
