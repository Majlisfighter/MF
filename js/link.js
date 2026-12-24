// ربط اللاعبين خارج Claude: وسيطا رسائل عامّان (MQTT) لإيجاد اللاعبين، ثم اتصال مباشر بين الجهازين (WebRTC) أثناء النزال
(function(){
if(window.claude||window.frameElement&&window.frameElement.id==='mfi') return;
var NS='majlis-fighter-online/v1/', URLS=window.MF_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'], RELAYS=window.MF_RELAYS||(window.MF_BROKERS?[]:['wss://nos.lol','wss://relay.primal.net']);
var enc=new TextEncoder(),dec=new TextDecoder(),rid=function(){return Array.from(crypto.getRandomValues(new Uint8Array(9)),function(b){return b.toString(36);}).join('').slice(0,14);};
function str(s){var b=enc.encode(s);return [b.length>>8,b.length&255].concat(Array.from(b));}
function pkt(h,body){var n=body.length,l=[];do{var d=n%128;n=n/128|0;l.push(n?d|128:d);}while(n);return new Uint8Array([h].concat(l,body));}
// اتصال بوسيط واحد لغرفة واحدة، يعيد المحاولة وحده
function link(url,topic,me,onMsg,onUp){
  var ws,up=false,dead=false,buf=new Uint8Array(0),ka,wait=800,wd;
  function open(){ if(dead)return; try{ws=new WebSocket(url,'mqtt');}catch(e){return again();} ws.binaryType='arraybuffer';
    wd=setTimeout(function(){if(!up)try{ws.close();}catch(e){}},9000);
    ws.onopen=function(){ var bye=JSON.stringify({f:me,bye:1}); ws.send(pkt(0x10,str('MQTT').concat([4,2|4,0,20],str('mf'+rid()),str(topic),str(bye)))); };
    ws.onmessage=function(e){ var a=new Uint8Array(e.data),c=new Uint8Array(buf.length+a.length);c.set(buf);c.set(a,buf.length);buf=c; if(buf.length>262144){buf=new Uint8Array(0);return;} parse(); };
    ws.onclose=function(){clearTimeout(wd);clearInterval(ka);up=false;buf=new Uint8Array(0);again();}; ws.onerror=function(){}; }
  function again(){ if(dead)return; setTimeout(open,wait); wait=Math.min(12000,wait*1.7); }
  function parse(){ for(;;){ if(buf.length<2)return; var n=0,m=1,i=1,b; do{ if(i>=buf.length)return; b=buf[i++]; n+=(b&127)*m; m*=128; }while(b&128&&i<5); if(buf.length<i+n)return; var h=buf[0],p=buf.subarray(i,i+n); buf=buf.slice(i+n); 
      if(h>>4===2){ if(p[1]!==0){ws.close();return;} ws.send(pkt(0x82,[0,1].concat(str(topic),[0]))); }
      else if(h>>4===9){ up=true;wait=800;clearTimeout(wd);clearInterval(ka);ka=setInterval(function(){try{ws.send(new Uint8Array([0xC0,0]));}catch(e){}},9000); onUp(); }
      else if(h>>4===3){ var t=(p[0]<<8|p[1])+2+((h>>1&3)?2:0); if(p.length-t<6000)try{onMsg(JSON.parse(dec.decode(p.subarray(t))));}catch(e){} } } }
  open();
  return {ok:function(){return up;},send:function(s){ if(up&&ws.readyState===1&&ws.bufferedAmount<60000)ws.send(pkt(0x30,str(topic).concat(Array.from(enc.encode(s))))); },end:function(){dead=true;clearInterval(ka);clearTimeout(wd);setTimeout(function(){try{ws.send(new Uint8Array([0xE0,0]));ws.close();}catch(e){}},150);}};
}
// مسار احتياطي على المنفذ 443 (مرحّلات Nostr برسائل عابرة) للشبكات التي تحجب المنافذ الأخرى
function relay(url,topic,me,onMsg,onUp,slow){
  var ws,up=false,dead=false,wait=1500,wd,ev=window.MF_SIGN(),pend=null,q=[],tm=0,last=0,K=21733,sub='s'+rid();
  function open(){ if(dead)return; try{ws=new WebSocket(url);}catch(e){return again();} wd=setTimeout(function(){if(!up)try{ws.close();}catch(e){}},9000);
    ws.onopen=function(){ ws.send(JSON.stringify(['REQ',sub,{kinds:[K],'#x':[topic],since:(Date.now()/1000|0)-20}])); };
    ws.onmessage=function(e){ if(typeof e.data!=='string'||e.data.length>9000)return; var m;try{m=JSON.parse(e.data);}catch(x){return;} if(m[0]==='EVENT'&&m[2]&&typeof m[2].content==='string'){ try{onMsg(JSON.parse(m[2].content));}catch(x){} } else if(m[0]==='EOSE'&&!up){ up=true;wait=1500;clearTimeout(wd);onUp(); } else if(m[0]==='CLOSED')ws.close(); };
    ws.onclose=function(){clearTimeout(wd);up=false;again();}; ws.onerror=function(){}; }
  function again(){ if(dead)return; setTimeout(open,wait); wait=Math.min(20000,wait*1.8); }
  function go(){ tm=0; if(!up||ws.readyState!==1)return; var s=q.length?q.shift():pend; if(!s)return; if(s===pend)pend=null; last=Date.now(); ws.send(JSON.stringify(['EVENT',ev(K,[['x',topic]],s)])); if(q.length||pend)arm(); }
  function arm(){ if(!tm)tm=setTimeout(go,Math.max(0,(q.length?60:slow())-(Date.now()-last))); }
  open();
  return {ok:function(){return up;},send:function(s,must){ if(!up)return; if(must){ if(q.length<40)q.push(s); if(tm){clearTimeout(tm);tm=0;} } else pend=s; arm(); },end:function(){dead=true;clearTimeout(wd);setTimeout(function(){try{ws.close();}catch(e){}},400);}};
}
function join(key){ return new Promise(function(done,bad){
  var me=rid(),mine={},seq=0,ses=Date.now(),peers={},cbs=[],links=[],tv=/^mf-tv/.test(key),lob=key==='mf-lobby'||tv,dead=false,ready=false,q=0,last=0,lastSlow=0,rtc={};
  peers[me]={peer:me,sameTab:true,kind:'viewer',presence:{}};
  function fire(j,u,l){ var ps=Object.keys(peers).map(function(k){return peers[k];}); cbs.slice().forEach(function(f){try{f({peers:ps,joined:j,updated:u,left:l});}catch(e){console.error(e);}}); }
  function all(o){var s=JSON.stringify(o);links.forEach(function(l){l.send(s,!!(o.to||o.bye));});}
  function drop(id){ var p=peers[id]; if(!p||id===me)return; delete peers[id]; if(rtc[id]){try{rtc[id].pc.close();}catch(e){} delete rtc[id];} fire([],[],[p]); }
  function flush(){ q=0; if(dead)return; last=Date.now(); var o={f:me,s:++seq,p:mine},fast=false,ids=Object.keys(peers).filter(function(k){return k!==me;});
    if(!lob&&ids.length){ var m=JSON.stringify(o); fast=ids.every(function(k){var r=rtc[k];if(r&&r.dc&&r.dc.readyState==='open'){try{r.dc.send(m);return true;}catch(e){}}return false;}); }
    if(!fast||last-lastSlow>450){ lastSlow=last; all(o); } }
  function push(){ if(!q)q=setTimeout(flush,Math.max(0,(tv?200:lob?150:30)-(Date.now()-last))); }
  function msg(o){ if(dead||!o||typeof o.f!=='string'||o.f===me||o.f.length>20)return; var id=o.f,p=peers[id];
    if(o.bye){drop(id);return;} if(o.to){ if(o.to===me&&!lob&&p)signal(id,o); return; } if(!o.p||typeof o.p!=='object'||!(o.s>0))return;
    if(p){ p.at=Date.now(); if(o.s<=p.s)return; p.s=o.s; p.presence=o.p; fire([],[p],[]); }
    else { if(Object.keys(peers).length>(lob?80:6))return; p=peers[id]={peer:id,sameTab:false,kind:'viewer',presence:o.p,s:o.s,at:Date.now()}; fire([p],[],[]); push(); if(!lob&&me>id)setTimeout(function(){call(id);},500); } }
  // الاتصال المباشر
  function mk(id){ if(!window.RTCPeerConnection)return null; if(rtc[id])try{rtc[id].pc.close();}catch(e){} var r=rtc[id]={ice:[]},pc=r.pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]});
    pc.onicecandidate=function(e){ if(e.candidate)all({f:me,to:id,c:e.candidate.toJSON()}); }; pc.ondatachannel=function(e){ch(r,e.channel);}; return r; }
  function ch(r,dc){ r.dc=dc; dc.onmessage=function(e){ if(typeof e.data==='string'&&e.data.length<6000)try{msg(JSON.parse(e.data));}catch(x){} }; dc.onopen=push; }
  function call(id){ var r=peers[id]&&mk(id); if(!r)return; ch(r,r.pc.createDataChannel('g',{ordered:false,maxRetransmits:0})); r.pc.createOffer().then(function(d){return r.pc.setLocalDescription(d);}).then(function(){all({f:me,to:id,d:r.pc.localDescription});}).catch(function(){}); }
  function signal(id,o){ var r=rtc[id]; try{ if(o.d&&o.d.type==='offer'){ if(r&&r.sd===o.d.sdp)return; r=mk(id); if(!r)return; r.sd=o.d.sdp; r.pc.setRemoteDescription(o.d).then(function(){return r.pc.createAnswer();}).then(function(a){return r.pc.setLocalDescription(a);}).then(function(){all({f:me,to:id,d:r.pc.localDescription});ice(r);}).catch(function(){}); }
      else if(o.d&&r&&!r.sd){ r.sd=o.d.sdp; r.pc.setRemoteDescription(o.d).then(function(){ice(r);}).catch(function(){}); } else if(o.c&&r){ r.ice.push(o.c); if(r.pc.remoteDescription)ice(r); } }catch(e){} }
  function ice(r){ r.ice.splice(0).forEach(function(c){r.pc.addIceCandidate(c).catch(function(){});}); }
  var hb=setInterval(function(){ var n=Date.now(); if(n-last>4000)push(); Object.keys(peers).forEach(function(k){ if(k!==me&&n-peers[k].at>(lob?22000:14000))drop(k); }); },1000);
  function leave(){ if(dead)return; all({f:me,bye:1}); dead=true; clearInterval(hb); clearTimeout(q); Object.keys(rtc).forEach(function(k){try{rtc[k].pc.close();}catch(e){}}); links.forEach(function(l){l.end();}); }
  addEventListener('pagehide',leave);
  var api={presence:function(o){ for(var k in o){ if(o[k]===null)delete mine[k]; else mine[k]=o[k]; } mine=Object.assign({},mine); push(); return Promise.resolve(); },
    onPeers:function(f){ cbs.push(f); setTimeout(function(){var ps=Object.keys(peers).map(function(k){return peers[k];}); f({peers:ps,joined:ps,updated:[],left:[]});},5); return function(){cbs=cbs.filter(function(x){return x!==f;});}; },
    leave:function(){leave();return Promise.resolve();}, stat:function(){return {up:links.map(function(l){return l.ok();}),rtc:Object.keys(rtc).map(function(k){return rtc[k].dc&&rtc[k].dc.readyState;})};}};
  window.MF_ROOMS=window.MF_ROOMS||{}; window.MF_ROOMS[tv?'tv':lob?'lobby':'match']=api;
  links=URLS.map(function(u){ return link(u,NS+key,me,msg,function(){ if(!ready){ready=true;done(api);} push(); }); });
  if(window.MF_SIGN)links=links.concat(RELAYS.map(function(u){ return relay(u,NS+key,me,msg,function(){ if(!ready){ready=true;done(api);} push(); },function(){ return tv?700:lob?1200:links.some(function(l,i){return i<URLS.length&&l.ok();})?700:130; }); }));
  setTimeout(function(){ if(!ready){leave();bad(new Error('offline'));} },15000);
}); }
window.claude={use:function(n){return Promise.resolve(n==='room'?{join:join}:null);}};
})();
