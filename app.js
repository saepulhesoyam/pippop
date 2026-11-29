/* Pip Pop Mobile - aplikasi mandiri: lagu + lirik -> video animasi karakter 2D (semua di HP). */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const S = {buf:null, env:[], rate:50, dur:0, bpm:110, lines:[], cast:{mom:null,kids:[]}, lib:{}, sel:null,
           zoom:{z:1,x:0,y:0}, lastT:0, playing:null, o:{title:"Lagu Anak Ceria",channel:"Pip Pop Tunes",tod:"day",fmt:"land",q:"hd",
           outro:"Thanks for watching! Subscribe to {channel}",lyrics:""}};
const WORDS = {en:["ONE","TWO","THREE","FOUR","FIVE","SIX"], id:["SATU","DUA","TIGA","EMPAT","LIMA","ENAM"]};
const COLORS = [["YELLOW","KUNING",[255,209,41]],["PINK","MERAH MUDA",[255,120,180]],["GREEN","HIJAU",[110,210,70]],["BLUE","BIRU",[90,170,255]],
  ["PURPLE","UNGU",[180,120,245]],["ORANGE","ORANYE",[255,150,40]],["RED","MERAH",[235,60,60]],["WHITE","PUTIH",[245,245,245]],["BROWN","COKELAT",[150,100,60]],["GRAY","ABU-ABU",[170,175,185]]];
const canvas = $("#cv"), g = canvas.getContext("2d");
const AC = () => (S.ac = S.ac || new (window.AudioContext||window.webkitAudioContext)());

/* ---------------- penyimpanan ---------------- */
function save(){ try{ localStorage.setItem("ppm", JSON.stringify({lib:S.lib,cast:S.cast,o:S.o,bpm:S.bpm})); }catch(e){} }
function load(){ try{ const d=JSON.parse(localStorage.getItem("ppm")||"null"); if(d){ S.lib=d.lib||{}; S.cast=d.cast||S.cast; Object.assign(S.o,d.o||{}); S.bpm=d.bpm||110; } }catch(e){}
  if(!Object.keys(S.lib).length) seedLib();
  if(!S.cast.mom) defaultCast(); }
function seedLib(){
  const P=[["pip","duck","Pip",[255,209,41],null,"none"],["mimi","cat","Mimi",[255,158,56],[255,235,210],"bow","stripes"],["bibi","bunny","Bibi",[247,240,232],[255,178,194],"flower_crown"],
   ["bruno","bear","Bruno",[158,102,61],[235,199,148],"scarf"],["doggo","dog","Doggo",[245,245,240],[60,60,66],"bowtie","spots"],["penny","pig","Penny",[255,173,189],null,"party_hat"],
   ["wooly","lamb","Wooly",[250,245,235],[89,71,64],"bow"],["chiko","chick","Chiko",[255,222,64],null,"straw_hat"],["panda","bear","Panda",[250,250,250],[30,30,34],"none","patch",true]];
  for(const p of P){ const c=defaultCard(p[1]); c.label=p[2]; c.rgb=p[3]; if(p[4]) c.rgb2=p[4]; c.accessory=p[5]||"none"; c.pattern=p[6]||"none"; c.twotone=!!p[7]; S.lib[p[0]]=c; } }
function defaultCast(){ const m=defaultCard("duck"); m.label="Mama"; m.rgb=[250,247,238]; m.accessory="bow"; m.lashes=true;
  S.cast={mom:m,kids:[]}; const cols=[[255,209,41],[255,120,180],[110,210,70]]; ["ONE","TWO","THREE"].forEach((w,i)=>{ const k=defaultCard("duck"); k.rgb=cols[i]; k.label="Pip"+(i+1); k.word=w; S.cast.kids.push(k); }); }

/* ---------------- audio ---------------- */
function analyse(buf){
  const ch=buf.getChannelData(0), ch2=buf.numberOfChannels>1?buf.getChannelData(1):ch, win=Math.floor(buf.sampleRate/S.rate), n=Math.floor(ch.length/win), env=new Float32Array(n);
  for(let i=0;i<n;i++){ let s=0; for(let j=0;j<win;j+=4){ const v=(ch[i*win+j]+ch2[i*win+j])*.5; s+=v*v; } env[i]=Math.sqrt(s/(win/4)); }
  const sorted=[...env].sort((a,b)=>a-b), p95=sorted[Math.floor(n*.95)]||1; for(let i=0;i<n;i++) env[i]=Math.min(1,env[i]/(p95||1));
  S.env=env; S.dur=buf.duration;
  // BPM: autokorelasi dari onset
  const on=new Float32Array(n); for(let i=1;i<n;i++) on[i]=Math.max(0,env[i]-env[i-1]);
  let best=0,bl=0; for(let bpm=70;bpm<=170;bpm++){ const lag=Math.round(60/bpm*S.rate); let s=0; for(let i=lag;i<n;i++) s+=on[i]*on[i-lag]; s/=Math.sqrt(bpm/100); if(s>best){best=s;bl=bpm;} }
  S.bpm=bl||110; $("#bpm").value=S.bpm;
}
const envAt = t => { const i=t*S.rate, a=Math.floor(i), f=i-a, e=S.env; if(!e.length||a<0||a>=e.length-1) return 0; return e[a]*(1-f)+e[a+1]*f; };
async function loadAudio(file){
  const ab=await file.arrayBuffer(); const buf=await AC().decodeAudioData(ab); S.buf=buf; analyse(buf);
  $("#audioinfo").textContent=`${file.name||"lagu"} · ${S.dur.toFixed(1)} dtk · ${S.bpm} BPM`; updateInfo(); autoTiming(); }
function demoSong(){
  const sr=44100, dur=40, oc=new OfflineAudioContext(1,sr*dur,sr), bpm=100, b=60/bpm;
  const mel=[0,0,7,7,9,9,7,-1,5,5,4,4,2,2,0,-1], root=261.63, f=n=>root*Math.pow(2,n/12);
  const note=(t,n,l,type,vol)=>{ const o=oc.createOscillator(), gn=oc.createGain(); o.type=type; o.frequency.value=f(n); gn.gain.setValueAtTime(0,t); gn.gain.linearRampToValueAtTime(vol,t+.02); gn.gain.exponentialRampToValueAtTime(.0008,t+l); o.connect(gn).connect(oc.destination); o.start(t); o.stop(t+l+.05); };
  for(let r=0;r<Math.floor(dur/(b*16));r++) mel.forEach((n,i)=>{ if(n>=0) note(r*b*16+i*b,n,b*.9,"triangle",.28); });
  for(let i=0;i<Math.floor(dur/b);i++){ if(i%4===0) note(i*b,-24+[0,5,7,5][(i>>2)%4],b*1.6,"sine",.35); const nb=oc.createBufferSource(), bf=oc.createBuffer(1,2000,sr); const d=bf.getChannelData(0); for(let j=0;j<2000;j++) d[j]=(Math.random()*2-1)*(1-j/2000); nb.buffer=bf; const gn=oc.createGain(); gn.gain.value=i%2?.18:.06; nb.connect(gn).connect(oc.destination); nb.start(i*b); }
  return oc.startRendering();
}

/* ---------------- lirik & waktu ---------------- */
function parseLyrics(txt){
  const out=[], seen=new Set(); let chorus=false;
  for(let raw of (txt||"").split(/\r?\n/)){
    const t=raw.trim(); if(!t) continue;
    const tag=t.match(/^\[(.*)\]$|^\((.*)\)$/);
    if(tag){ chorus=/chorus|refrain|reff|hook/i.test(tag[1]||tag[2]||""); continue; }
    const key=t.toLowerCase().replace(/[^a-z0-9 ]/g,""), rep=seen.has(key); seen.add(key);
    out.push({text:t,t0:0,t1:0,chorus:chorus||rep});
  } return out; }
function autoTiming(){
  S.o.lyrics=$("#lyrics").value; S.lines=parseLyrics(S.o.lyrics); if(!S.lines.length||!S.dur) return;
  let vs=0, ve=S.dur; for(let i=0;i<S.env.length;i++){ if(S.env[i]>.15){ vs=Math.max(0,i/S.rate-.2); break; } }
  for(let i=S.env.length-1;i>=0;i--){ if(S.env[i]>.15){ ve=Math.min(S.dur,i/S.rate+.5); break; } }
  const w=S.lines.map(l=>l.text.length+8), tot=w.reduce((a,b)=>a+b,0); let t=vs; const span=ve-vs;
  S.lines.forEach((l,i)=>{ l.t0=t; t+=span*w[i]/tot; l.t1=t-span*.012; });
  $("#syncinfo").textContent=`${S.lines.length} baris, waktu otomatis (rata). Untuk hasil lebih pas, pakai Sinkron ketuk.`; save(); }
function tapSync(){
  S.o.lyrics=$("#lyrics").value; const L=parseLyrics(S.o.lyrics); if(!L.length||!S.buf){ alert("Pilih lagu dan isi lirik dulu."); return; }
  const box=$("#tapbox"), btn=$("#tapbtn"), cur=$("#tapline"); box.hidden=false; let i=0; const src=AC().createBufferSource(); src.buffer=S.buf; src.connect(AC().destination); const t0=AC().currentTime+.3; src.start(t0);
  const show=()=>{ cur.textContent=i<L.length?`Baris ${i+1}/${L.length}:  ${L[i].text}`:"Selesai!"; };
  show();
  const stop=()=>{ try{src.stop();}catch(e){} box.hidden=true; btn.onclick=null; };
  btn.onclick=()=>{ const t=Math.max(0,AC().currentTime-t0-.08); L[i].t0=t; i++; if(i>=L.length){ L.forEach((l,k)=>l.t1=(k<L.length-1?L[k+1].t0:Math.min(S.dur,l.t0+4))-.05); S.lines=L; stop(); $("#syncinfo").textContent=`Sinkron ketuk selesai (${L.length} baris).`; save(); } else show(); };
  $("#tapcancel").onclick=stop; src.onended=()=>{ if(i<L.length&&!box.hidden) stop(); };
}

/* ---------------- adegan ---------------- */
function cardsAll(){ const n=S.cast.kids.length; const arr=[]; const mid=Math.floor((n+1)/2); S.cast.kids.forEach((k,i)=>{ if(i===mid) arr.push({c:S.cast.mom,mom:true}); arr.push({c:k,kid:i}); }); if(!arr.some(a=>a.mom)) arr.push({c:S.cast.mom,mom:true}); return arr; }
function layout(W,H,k,arr){
  const n=arr.length, port=H>W, base=port?W/540:k, pos=[];
  if(!port){ const sc=Math.min(.95,4.6/n)*base; arr.forEach((a,i)=>pos.push({x:W*(n===1?.5:.13+.74*i/(n-1)),y:H*(.9+(i%2?.0:.025)),s:sc*(a.mom?1.2:1)})); }
  else { const rows=n>3?2:1, per=Math.ceil(n/rows), sc=Math.min(.8,2.6/per)*base*1.1;
    arr.forEach((a,i)=>{ const r=Math.floor(i/per), j=i%per, cnt=Math.min(per,n-r*per); pos.push({x:W*(cnt===1?.5:.17+.66*j/(cnt-1)),y:H*(rows===1?.86:(r?.9:.75)),s:sc*(a.mom?1.15:1)*(r?1:.85)}); }); }
  return pos; }
function wrap(g,txt,maxw){ const w=txt.split(" "), rows=[]; let cur=""; for(const x of w){ const t=cur?cur+" "+x:x; if(g.measureText(t).width>maxw&&cur){ rows.push(cur); cur=x; } else cur=t; } rows.push(cur); return rows; }
function outline(g,txt,x,y,fill,sw){ g.lineWidth=sw; g.strokeStyle="#3a1f5c"; g.lineJoin="round"; g.strokeText(txt,x,y); g.fillStyle=fill; g.fillText(txt,x,y); }

function frame(t,dt){
  const W=canvas.width,H=canvas.height, port=H>W, k=port?W/540:H/540, o=S.o, dur=S.dur||60;
  const prog=Math.max(0,Math.min(1,t/dur)), e=envAt(t), energy=.35+.65*e;
  const li=S.lines.findIndex(l=>t>=l.t0&&t<l.t1), line=li>=0?S.lines[li]:null;
  const arr=cardsAll(), pos=layout(W,H,k,arr);
  let focus=-1; if(line){ arr.forEach((a,i)=>{ if(a.kid!==undefined&&a.c.word&&new RegExp("(^|[^a-zA-Z])"+a.c.word.replace(/[^A-Za-z0-9 -]/g,"")+"($|[^a-zA-Z])","i").test(line.text)) focus=i; }); }
  // kamera
  const Z=S.zoom, tz=focus>=0?(port?1.3:1.55):(t<3?1.08:1), tx=focus>=0?pos[focus].x:W/2, ty=focus>=0?pos[focus].y-110*k:H/2;
  const a=1-Math.exp(-6*dt); Z.z+=(tz-Z.z)*a; Z.x+=(tx-Z.x)*a; Z.y+=(ty-Z.y)*a;
  const hw=W/(2*Z.z), hh=H/(2*Z.z), cx=Math.max(hw,Math.min(W-hw,Z.x)), cy=Math.max(hh,Math.min(H-hh,Z.y));
  g.clearRect(0,0,W,H); g.save(); g.translate(W/2,H/2); g.scale(Z.z,Z.z); g.translate(-cx,-cy);
  drawWorld(g,W,H,t,prog,o.tod,k);
  const ph=t*S.bpm/60;
  arr.forEach((a,i)=>{ const p=pos[i], me=i===focus, chorus=line&&line.chorus;
    const hop=energy*Math.abs(Math.sin(Math.PI*(ph+i*.25)))*(me?1.3:1), singing=(me||chorus||(!!line&&a.mom))?1:.55;
    const f=((t+i*1.31)%3.4), blink=f<.15?Math.sin(f/.15*Math.PI):0;
    const pose={t:t+i,hop,squash:Math.cos(Math.PI*(ph+i*.25)*1)*energy,tilt:Math.sin(Math.PI*(ph+i*.25))*.07*energy,mouth:line?Math.min(1,e*1.7*singing):0,blink,
      arm:(chorus||me)?1:0,energy:energy*(me||chorus?1.2:.8),step:(prog>.12&&prog<.45)?.6:0,brow:me?1:0,nod:Math.sin(ph*Math.PI*2)*energy,look:Math.sin(t*.7+i)};
    drawChar(g,a.c,p.x,p.y,p.s,pose); });
  g.restore();
  // overlay (tidak ikut zoom)
  g.textAlign="center"; g.textBaseline="middle";
  if(focus>=0){ const w=arr[focus].c.word, pop=Math.min(1,(t-line.t0)*6+.3), sz=(port?78:96)*k*(.7+.3*Math.sin(pop*Math.PI/2)+ .08*Math.sin(t*10)); g.font=`900 ${sz}px Arial Rounded MT Bold,Arial,sans-serif`; outline(g,w,W/2,H*.2,rgbs(arr[focus].c.rgb),12*k); }
  if(line){ const sz=(port?36:34)*k; g.font=`800 ${sz}px Arial,sans-serif`; const rows=wrap(g,line.text,W*.9), prog2=Math.max(0,Math.min(1,(t-line.t0)/Math.max(.1,line.t1-line.t0))), y0=H*(port?.955:.955)-(rows.length-1)*sz*1.1;
    g.fillStyle="rgba(30,10,60,.35)"; const bw=W*.94; g.beginPath(); g.roundRect?g.roundRect(W/2-bw/2,y0-sz*.8,bw,sz*(1.2*rows.length+.5),18*k):g.rect(W/2-bw/2,y0-sz*.8,bw,sz*(1.2*rows.length+.5)); g.fill();
    let tot=rows.join(" ").length, shown=Math.floor(tot*prog2*1.15), used=0;
    rows.forEach((r,j)=>{ const y=y0+j*sz*1.15; const part=Math.max(0,Math.min(r.length,shown-used)); used+=r.length+1; g.textAlign="left"; const w=g.measureText(r).width, x=W/2-w/2; g.fillStyle="#fff"; g.fillText(r,x,y); g.fillStyle="#ffd84a"; g.fillText(r.slice(0,part),x,y); g.textAlign="center"; }); }
  if(t<3){ const al=Math.min(1,(3-t)); g.fillStyle=`rgba(40,20,90,${.55*al})`; g.fillRect(0,0,W,H); g.globalAlpha=al; g.font=`900 ${(port?60:72)*k}px Arial,sans-serif`; const rs=wrap(g,o.title,W*.88); rs.forEach((r,j)=>outline(g,r,W/2,H*.38+(j-(rs.length-1)/2)*80*k,"#ffe066",12*k)); g.font=`800 ${34*k}px Arial,sans-serif`; outline(g,o.channel,W/2,H*.38+rs.length*50*k+40*k,"#fff",8*k); g.globalAlpha=1; }
  if(dur-t<4){ const al=Math.min(1,(4-(dur-t))); g.fillStyle=`rgba(40,20,90,${.6*al})`; g.fillRect(0,0,W,H); g.globalAlpha=al; g.font=`900 ${(port?44:52)*k}px Arial,sans-serif`; wrap(g,o.outro.replace("{channel}",o.channel),W*.85).forEach((r,j,A)=>outline(g,r,W/2,H*.45+(j-(A.length-1)/2)*64*k,"#fff",10*k)); g.globalAlpha=1; }
  g.font=`800 ${22*k}px Arial,sans-serif`; g.textAlign="right"; g.globalAlpha=.8; outline(g,o.channel,W-16*k,28*k,"#fff",5*k); g.globalAlpha=1; g.textAlign="center";
}

/* ---------------- ukuran, pratinjau, ekspor ---------------- */
function size(){ const q={sd:540,hd:720,fhd:1080}[S.o.q]||720; return S.o.fmt==="port"?[Math.round(q*9/16),q]:[Math.round(q*16/9),q]; }
function applySize(){ const [w,h]=size(); canvas.width=w; canvas.height=h; }
function stopPlay(){ if(S.playing){ S.playing.stop(); S.playing=null; } }
function play(){
  if(!S.buf){ alert("Pilih lagu dulu (atau pakai Lagu demo)."); return; } stopPlay(); applySize(); AC().resume();
  if(!S.lines.length) autoTiming();
  const src=AC().createBufferSource(); src.buffer=S.buf; src.connect(AC().destination); const t0=AC().currentTime+.1; src.start(t0); S.zoom={z:1,x:canvas.width/2,y:canvas.height/2};
  let last=0, alive=true; const loop=()=>{ if(!alive) return; const t=Math.max(0,AC().currentTime-t0); frame(t,Math.max(.001,t-last)); last=t; $("#seek").value=t/S.dur*1000; if(t<S.dur) requestAnimationFrame(loop); else stopPlay(); }; loop();
  S.playing={stop:()=>{ alive=false; try{src.stop();}catch(e){} }}; }
function pickMime(){ const c=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"]; return c.find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m))||""; }
async function exportVideo(){
  if(!S.buf){ alert("Pilih lagu dulu."); return; } if(!window.MediaRecorder){ alert("Browser ini belum mendukung perekaman video. Pakai Chrome terbaru."); return; }
  stopPlay(); applySize(); autoTimingIfEmpty(); const ctx=AC(); await ctx.resume();
  let wl=null; try{ wl=await navigator.wakeLock.request("screen"); }catch(e){}
  const dest=ctx.createMediaStreamDestination(), src=ctx.createBufferSource(); src.buffer=S.buf; src.connect(dest);
  const stream=canvas.captureStream(30); dest.stream.getAudioTracks().forEach(tr=>stream.addTrack(tr));
  const mime=pickMime(), rec=new MediaRecorder(stream,{mimeType:mime||undefined,videoBitsPerSecond:{sd:3e6,hd:6e6,fhd:10e6}[S.o.q]||6e6}), chunks=[];
  rec.ondataavailable=ev=>{ if(ev.data.size) chunks.push(ev.data); };
  const prog=$("#expprog"), msg=$("#expmsg"); $("#exportbox").hidden=false; $("#result").hidden=true; S.zoom={z:1,x:canvas.width/2,y:canvas.height/2};
  const done=new Promise(r=>rec.onstop=r); rec.start(1000); const t0=ctx.currentTime+.2; src.start(t0); let last=0, run=true; S.cancel=()=>{ run=false; };
  await new Promise(res=>{ const loop=()=>{ const t=Math.max(0,ctx.currentTime-t0); frame(t,Math.max(.001,t-last)); last=t; prog.value=t/S.dur*100; msg.textContent=`Merekam ${t.toFixed(0)} / ${S.dur.toFixed(0)} detik. Jangan tutup layar atau pindah aplikasi.`; if(t<S.dur+.3&&run) requestAnimationFrame(loop); else res(); }; loop(); });
  try{src.stop();}catch(e){} rec.stop(); await done; if(wl) try{wl.release();}catch(e){}
  const type=(mime||"video/webm").split(";")[0], blob=new Blob(chunks,{type}), url=URL.createObjectURL(blob), ext=type.includes("mp4")?"mp4":"webm";
  const name=(S.o.title||"video").replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"_")+"."+ext;
  $("#exportbox").hidden=true; $("#result").hidden=false; $("#outvideo").src=url; const a=$("#dl"); a.href=url; a.download=name; a.textContent="Simpan "+name+" ("+(blob.size/1048576).toFixed(1)+" MB)";
  $("#share").onclick=async()=>{ try{ const f=new File([blob],name,{type}); if(navigator.canShare&&navigator.canShare({files:[f]})) await navigator.share({files:[f],title:S.o.title}); else alert("Bagikan tidak didukung; pakai tombol Simpan."); }catch(e){} };
  $("#resnote").textContent=ext==="webm"?"Format WebM (diterima YouTube). Bila ingin MP4, ubah dengan aplikasi konversi mana pun.":"Format MP4 siap unggah ke YouTube.";
}
function autoTimingIfEmpty(){ if(!S.lines.length||S.lines.every(l=>l.t1<=l.t0)) autoTiming(); }

/* ---------------- UI karakter ---------------- */
function thumb(card,w=120,h=140){ const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); x.fillStyle="#e8f6ff"; x.fillRect(0,0,w,h); x.fillStyle="#9ad46a"; x.fillRect(0,h*.82,w,h*.18); drawChar(x,card,w/2,h*.9,.52,{t:0}); return c; }
function renderLib(){
  const box=$("#lib"); box.innerHTML="";
  for(const [id,c] of Object.entries(S.lib)){ const d=document.createElement("button"); d.className="card"+(S.sel===id?" sel":""); d.appendChild(thumb(c)); const s=document.createElement("span"); s.textContent=c.label; d.appendChild(s); d.onclick=()=>{ S.sel=id; fillEditor(c); renderLib(); }; box.appendChild(d); }
  const cast=$("#cast"); cast.innerHTML=""; const mk=(c,title,rm)=>{ const d=document.createElement("div"); d.className="cc"; d.appendChild(thumb(c,90,105)); const i=document.createElement("div"); i.innerHTML=`<b>${title}</b><br><small>${SPECIES[c.species].label}</small>`; d.appendChild(i);
    if(rm!==null){ const inp=document.createElement("input"); inp.placeholder="kata di layar"; inp.value=c.word||""; inp.oninput=()=>{ c.word=inp.value.toUpperCase(); save(); }; d.appendChild(inp); const b=document.createElement("button"); b.textContent="✕"; b.onclick=()=>{ S.cast.kids.splice(rm,1); save(); renderLib(); }; d.appendChild(b); } cast.appendChild(d); };
  mk(S.cast.mom,"Induk: "+S.cast.mom.label,null); S.cast.kids.forEach((c,i)=>mk(c,c.label,i)); updateInfo(); }
function fillEditor(c){ $("#e_sp").value=c.species; $("#e_name").value=c.label; $("#e_c1").value=rgb2hex(c.rgb); $("#e_c2").value=rgb2hex(c.rgb2); $("#e_acc").value=c.accessory; $("#e_ac").value=rgb2hex(c.accessory_rgb); $("#e_pat").value=c.pattern; $("#e_tt").checked=!!c.twotone; $("#e_eye").value=rgb2hex(c.eye); drawPrev(); }
function readEditor(){ const c=defaultCard($("#e_sp").value); c.label=$("#e_name").value||SPECIES[c.species].label; c.rgb=hex2rgb($("#e_c1").value); c.rgb2=hex2rgb($("#e_c2").value); c.accessory=$("#e_acc").value; c.accessory_rgb=hex2rgb($("#e_ac").value); c.pattern=$("#e_pat").value; c.twotone=$("#e_tt").checked; c.eye=hex2rgb($("#e_eye").value); return c; }
function drawPrev(){ const p=$("#prev"), x=p.getContext("2d"); x.clearRect(0,0,p.width,p.height); x.fillStyle="#e8f6ff"; x.fillRect(0,0,p.width,p.height); x.fillStyle="#9ad46a"; x.fillRect(0,p.height*.85,p.width,p.height*.15); drawChar(x,readEditor(),p.width/2,p.height*.92,1.55,{t:0,mouth:.2}); }
function autoWords(kind){ const kids=S.cast.kids; if(kind==="num"||kind==="numid") kids.forEach((k,i)=>k.word=WORDS[kind==="num"?"en":"id"][i]||""); else if(kind==="col"||kind==="colid") kids.forEach(k=>{ let b=COLORS[0],d=1e9; for(const c of COLORS){ const dd=c[2].reduce((s,v,i)=>s+(v-k.rgb[i])**2,0); if(dd<d){d=dd;b=c;} } k.word=b[kind==="col"?0:1]; }); else kids.forEach(k=>k.word=""); save(); renderLib(); }
function updateInfo(){ $("#castinfo").textContent=`${1+S.cast.kids.length} karakter (1 induk + ${S.cast.kids.length} anak)`; }

/* ---------------- start ---------------- */
function init(){
  load(); const sp=$("#e_sp"); for(const [k,v] of Object.entries(SPECIES)) sp.add(new Option(v.label,k));
  for(const a of ACCESSORIES) $("#e_acc").add(new Option(ACC_LABEL[a],a)); for(const p of PATTERNS) $("#e_pat").add(new Option(PAT_LABEL[p],p));
  $$("nav button").forEach(b=>b.onclick=()=>{ $$("nav button").forEach(x=>x.classList.toggle("on",x===b)); $$("section").forEach(s=>s.hidden=s.id!==b.dataset.t); if(b.dataset.t==="s_out") applySize(); });
  $("#audio").onchange=e=>e.target.files[0]&&loadAudio(e.target.files[0]).catch(err=>alert("Gagal membaca lagu: "+err.message));
  $("#demo").onclick=async()=>{ const b=await demoSong(); S.buf=b; analyse(b); S.bpm=100; $("#bpm").value=100; $("#audioinfo").textContent="Lagu demo · "+b.duration.toFixed(0)+" dtk"; $("#lyrics").value="[verse]\nOne little duck goes out to play\nTwo little ducks swim all day\nThree little ducks say quack quack quack\nAll come home and wave back\n\n[chorus]\nQuack quack quack little ducks\nSplash splash splash in the pond\nQuack quack quack little ducks\nWe love to sing along"; S.o.title="Three Little Ducks"; $("#o_title").value=S.o.title; autoTiming(); };
  $("#lyrics").value=S.o.lyrics||""; $("#lyrics").oninput=()=>{ S.o.lyrics=$("#lyrics").value; save(); };
  $("#bpm").onchange=()=>{ S.bpm=+$("#bpm").value||110; save(); };
  $("#autosync").onclick=autoTiming; $("#tapsync").onclick=tapSync;
  for(const id of ["title","channel","outro"]){ const el=$("#o_"+id); el.value=S.o[id]; el.oninput=()=>{ S.o[id]=el.value; save(); }; }
  for(const id of ["tod","fmt","q"]){ const el=$("#o_"+id); el.value=S.o[id]; el.onchange=()=>{ S.o[id]=el.value; save(); applySize(); }; }
  ["e_sp","e_name","e_c1","e_c2","e_acc","e_ac","e_pat","e_tt","e_eye"].forEach(id=>$("#"+id).oninput=drawPrev);
  $("#b_save").onclick=()=>{ if(!S.sel) return alert("Pilih karakter dulu atau pakai Simpan baru."); S.lib[S.sel]=readEditor(); save(); renderLib(); };
  $("#b_new").onclick=()=>{ const id="k"+Date.now(); S.lib[id]=readEditor(); S.sel=id; save(); renderLib(); };
  $("#b_del").onclick=()=>{ if(S.sel&&confirm("Hapus karakter ini?")){ delete S.lib[S.sel]; S.sel=null; save(); renderLib(); } };
  $("#b_rand").onclick=()=>{ const c=randomCard(); fillEditor(c); };
  $("#b_mom").onclick=()=>{ if(!S.sel) return; const c=JSON.parse(JSON.stringify(S.lib[S.sel])); c.lashes=true; S.cast.mom=c; save(); renderLib(); };
  $("#b_kid").onclick=()=>{ if(!S.sel) return; if(S.cast.kids.length>=6) return alert("Maksimal 6 anak."); S.cast.kids.push(JSON.parse(JSON.stringify(S.lib[S.sel]))); save(); renderLib(); };
  $$("[data-w]").forEach(b=>b.onclick=()=>autoWords(b.dataset.w));
  $("#b_play").onclick=play; $("#b_stop").onclick=stopPlay; $("#b_export").onclick=exportVideo; $("#expcancel").onclick=()=>S.cancel&&S.cancel();
  renderLib(); fillEditor(S.lib[Object.keys(S.lib)[0]]); applySize();
  if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
}
window.addEventListener("DOMContentLoaded",init);
