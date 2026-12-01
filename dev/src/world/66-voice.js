/* ---------- King George's voice, and the visitor's ----------
   Speaking: the visitor's own browser reads King George's words aloud (the Web Speech API): nothing is recorded and no sound
   file is used. A deep, slow British voice is chosen when the device has one. Visitors can turn it off with the speaker
   button in his speech bubble; the choice is remembered on their device ('georgeVoice').
   Listening: where the browser offers it, the microphone button turns the visitor's speech into text for the question box.
   The browser asks the visitor's permission first, and the gallery only ever receives the text. */
var Voice=(function(){var S=window.speechSynthesis,ok=!!(S&&window.SpeechSynthesisUtterance),on=true,voice=null,primed=false,turn=0,SR=window.SpeechRecognition||window.webkitSpeechRecognition,rec=null;
 try{if(localStorage.getItem('georgeVoice')==='0')on=false}catch(e){}
 function pick(){if(!ok)return;var L=[];try{L=S.getVoices()||[]}catch(e){}if(!L.length)return;var j,i,en=function(v){return /^en/i.test(v.lang||'')};
  var want=[/Microsoft George/i,/Google UK English Male/i,/^Daniel\b/i,/^Arthur\b/i,/Microsoft Ryan/i,/^Oliver\b/i,/Microsoft (Thomas|Ollie|Alfie|Elliot)/i,/UK English Male|British.*Male/i];
  for(i=0;i<want.length&&!voice;i++)for(j=0;j<L.length;j++)if(want[i].test(L[j].name||'')&&en(L[j])){voice=L[j];break}
  if(!voice)for(j=0;j<L.length;j++)if(/^en[-_]GB/i.test(L[j].lang||'')){voice=L[j];break}
  if(!voice)for(j=0;j<L.length;j++)if(en(L[j])){voice=L[j];break}}
 if(ok){pick();try{S.addEventListener('voiceschanged',function(){voice=null;pick()})}catch(e){}}
 function stop(){turn++;if(ok)try{S.cancel()}catch(e){}}
 /* read it aloud, a sentence at a time (some browsers cut long speeches short); done(true) when it has all been said */
 function say(text,done){stop();if(!ok||!on||!text){if(done)done(false);return}
  var my=turn,parts=String(text).replace(/\s*[—–]\s*/g,', ').replace(/\s*·\s*/g,', ').replace(/[“”"]/g,'').match(/[^.!?…]+[.!?…]*\s*/g)||[String(text)],i=0;if(!voice)pick();
  (function next(){if(my!==turn)return;if(i>=parts.length){if(done)done(true);return}var tx=parts[i++].trim();if(!tx){next();return}
   var u=new SpeechSynthesisUtterance(tx),fired=false,go=function(){if(fired)return;fired=true;next()};
   if(voice){u.voice=voice;u.lang=voice.lang}else u.lang='en-GB';u.rate=.9;u.pitch=.72;u.volume=1;u.onend=go;u.onerror=go;
   try{S.speak(u)}catch(e){go()}})()}
 /* phones only let a page speak after a tap: Begin calls this, so everything he says afterwards may be heard */
 function prime(){if(!ok||!on||primed)return;primed=true;try{var u=new SpeechSynthesisUtterance(' ');u.volume=0;S.speak(u)}catch(e){}}
 function set(v){on=!!v;try{localStorage.setItem('georgeVoice',on?'1':'0')}catch(e){}if(!on)stop()}
 /* listen once: o.text(words so far), o.done(the words, or '' if nothing was heard), o.err(why) */
 function hush(){if(rec){var r=rec;rec=null;try{r.abort()}catch(e){}}}
 function listen(o){if(!SR)return false;hush();stop();
  try{var r=new SR(),fin='',over=false;r.lang='en-GB';r.interimResults=true;r.maxAlternatives=1;r.continuous=false;
   r.onresult=function(e){var t='';for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;fin=t;if(rec===r)o.text(t)};
   r.onerror=function(e){if(rec===r&&o.err)o.err(e&&e.error||'')};
   r.onend=function(){if(over)return;over=true;var mine=rec===r;if(mine)rec=null;if(mine)o.done(fin.trim())};
   rec=r;r.start();return true}catch(e){rec=null;return false}}
 addEventListener('pagehide',function(){stop();hush()});
 return{ok:ok,hears:!!SR,on:function(){return ok&&on},set:set,say:say,stop:stop,prime:prime,listen:listen,hush:hush,listening:function(){return !!rec}}})();
