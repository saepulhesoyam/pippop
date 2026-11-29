/* Pip Pop Mobile - karakter 2D gaya boneka (canvas). 8 spesies, aksesori, pola. */
const SPECIES = {
  duck:  {label:"Bebek",     rgb:[255,209,41],  rgb2:[255,140,20],  kind:"beak",  ears:null,   tail:"feather", limb:"wing", foot:"web"},
  chick: {label:"Anak ayam", rgb:[255,222,64],  rgb2:[255,140,30],  kind:"beak",  ears:null,   tail:"tuft",    limb:"wing", foot:"thin", tuft:true},
  bunny: {label:"Kelinci",   rgb:[247,240,232], rgb2:[255,178,194], kind:"snout", ears:"long",  tail:"cotton",  limb:"arm",  foot:"paw", whisk:true, nose:"heart"},
  bear:  {label:"Beruang",   rgb:[158,102,61],  rgb2:[235,199,148], kind:"snout", ears:"round", tail:"nub",     limb:"arm",  foot:"paw", nose:"oval"},
  cat:   {label:"Kucing",    rgb:[255,158,56],  rgb2:[255,235,210], kind:"snout", ears:"tri",   tail:"long",    limb:"arm",  foot:"paw", whisk:true, nose:"tri"},
  dog:   {label:"Anjing",    rgb:[217,168,107], rgb2:[255,237,209], kind:"snout", ears:"floppy",tail:"up",      limb:"arm",  foot:"paw", nose:"oval"},
  pig:   {label:"Babi",      rgb:[255,173,189], rgb2:[255,133,158], kind:"snout", ears:"pig",   tail:"curl",    limb:"arm",  foot:"hoof", nose:"pig"},
  lamb:  {label:"Domba",     rgb:[250,245,235], rgb2:[89,71,64],    kind:"snout", ears:"side",  tail:"nub",     limb:"arm",  foot:"hoof", nose:"oval", wool:true}
};
const ACCESSORIES = ["none","bow","party_hat","glasses","scarf","bowtie","flower_crown","crown","straw_hat"];
const ACC_LABEL = {none:"Tanpa",bow:"Pita",party_hat:"Topi pesta",glasses:"Kacamata",scarf:"Syal",bowtie:"Dasi kupu",flower_crown:"Mahkota bunga",crown:"Mahkota",straw_hat:"Topi jerami"};
const PATTERNS = ["none","spots","stripes","patch"];
const PAT_LABEL = {none:"Polos",spots:"Bintik",stripes:"Garis",patch:"Bercak mata"};

const rgbs = a => "rgb(" + a.map(v=>Math.max(0,Math.min(255,Math.round(v)))).join(",") + ")";
const shade = (a,k) => a.map(v=>v*k);
const mixc = (a,b,t) => a.map((v,i)=>v*(1-t)+b[i]*t);
const hex2rgb = h => [1,3,5].map(i=>parseInt(h.substr(i,2),16));
const rgb2hex = a => "#" + a.map(v=>Math.round(v).toString(16).padStart(2,"0")).join("");

function ell(g,cx,cy,rx,ry,col,o){
  o=o||{}; g.save(); g.translate(cx,cy); if(o.rot) g.rotate(o.rot);
  let fill;
  if(o.flat){ fill=rgbs(col); }
  else {
    const gr=g.createRadialGradient(-rx*.3,-ry*.4,Math.min(rx,ry)*.1,0,0,Math.max(rx,ry)*1.05);
    gr.addColorStop(0,rgbs(mixc(col,[255,255,255],.28)));
    gr.addColorStop(.55,rgbs(col));
    gr.addColorStop(1,rgbs(shade(col,.78)));
    fill=gr;
  }
  g.beginPath(); g.ellipse(0,0,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);
  g.fillStyle=fill; g.fill();
  if(o.line){ g.lineWidth=o.line; g.strokeStyle=rgbs(shade(col,.55)); g.stroke(); }
  g.restore();
}

function defaultCard(species){
  const s=SPECIES[species]||SPECIES.duck;
  return {species:species||"duck",label:s.label,rgb:s.rgb.slice(),rgb2:s.rgb2.slice(),eye:[26,15,10],
          accessory:"none",accessory_rgb:[255,90,140],pattern:"none",twotone:false,lashes:false,word:""};
}

/* c = kartu, (x,y)= titik tanah tengah, s = skala (1 = badan ~ 60px), p = pose */
function drawChar(g,c,x,y,s,p){
  p=p||{}; const sp=SPECIES[c.species]||SPECIES.duck, u=60*s;
  const rgb=c.rgb, rgb2=c.rgb2, tt=c.twotone;
  const hop=(p.hop||0), sq=(p.squash||0);
  const bx=x, by=y-1.05*u-hop*.45*u;
  const limbC = tt?rgb2:rgb;
  const dark = shade(tt?rgb2:rgb,.55);
  const beakC = (sp.kind==="beak")?rgb2:[255,140,20];
  g.save();
  // bayangan
  g.save(); g.globalAlpha=.22*(1-Math.min(1,hop*.6)); ell(g,x,y+.02*u,1.0*u,.2*u,[0,30,0],{flat:true}); g.restore();
  // ekor
  g.save(); g.translate(bx+.75*u,by+.35*u);
  const wag=Math.sin((p.t||0)*9)*.25*(p.energy||0);
  g.rotate(wag);
  if(sp.tail==="feather"){ ell(g,.15*u,-.1*u,.3*u,.18*u,rgb,{rot:-.5}); }
  else if(sp.tail==="tuft"){ for(let i=-1;i<=1;i++) ell(g,.2*u,-.15*u+i*.12*u,.2*u,.09*u,rgb,{rot:-.4+i*.35}); }
  else if(sp.tail==="cotton"){ ell(g,.2*u,0,.25*u,.25*u,mixc(rgb,[255,255,255],.5)); }
  else if(sp.tail==="nub"){ ell(g,.15*u,0,.17*u,.17*u,rgb); }
  else if(sp.tail==="long"){ g.lineCap="round"; g.strokeStyle=rgbs(rgb); g.lineWidth=.22*u; g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(.6*u,.1*u,.9*u,-.5*u,.55*u,-1.0*u); g.stroke(); ell(g,.55*u,-1.0*u,.13*u,.13*u,dark); }
  else if(sp.tail==="up"){ ell(g,.25*u,-.3*u,.14*u,.4*u,rgb,{rot:.6}); }
  else if(sp.tail==="curl"){ g.strokeStyle=rgbs(rgb2); g.lineWidth=.09*u; g.lineCap="round"; g.beginPath(); g.arc(.25*u,-.1*u,.17*u,Math.PI*.2,Math.PI*1.9); g.stroke(); }
  g.restore();
  // kaki
  const step=p.step||0;
  for(const sx of [-1,1]){
    const fy=y-.05*u-Math.max(0,Math.sin((p.t||0)*8+sx)*step)*.18*u;
    if(sp.foot==="web"){ ell(g,bx+sx*.38*u,fy,.34*u,.14*u,rgb2); }
    else if(sp.foot==="thin"){ g.strokeStyle=rgbs(rgb2); g.lineWidth=.06*u; g.beginPath(); g.moveTo(bx+sx*.35*u,by+.8*u); g.lineTo(bx+sx*.35*u,fy); g.stroke(); ell(g,bx+sx*.4*u,fy,.22*u,.1*u,rgb2); }
    else { ell(g,bx+sx*.38*u,fy-.06*u,.3*u,.2*u,sp.foot==="hoof"?dark:(tt?rgb2:rgb)); if(sp.foot==="paw"){ for(const k of [-1,0,1]) ell(g,bx+sx*.38*u+k*.1*u,fy+.06*u,.04*u,.04*u,dark,{flat:true}); } }
  }
  // badan
  g.save(); g.translate(bx,by); g.scale(1+.05*sq,1-.05*sq); g.translate(-bx,-by);
  ell(g,bx,by,.98*u,1.0*u,rgb);
  ell(g,bx,by+.28*u,.62*u,.62*u,sp.wool?rgb:mixc(rgb,sp.rgb2&&c.species!=="duck"&&c.species!=="chick"?rgb2:[255,255,255],.45));
  if(c.pattern==="stripes"){
    g.save(); g.beginPath(); g.ellipse(bx,by,.98*u,1.0*u,0,0,Math.PI*2); g.clip();
    g.strokeStyle=rgbs(shade(rgb,.6)); g.lineWidth=.13*u; g.lineCap="round";
    for(const dy of [-.45,-.1,.25]){ g.beginPath(); g.moveTo(bx-1.05*u,by+dy*u); g.quadraticCurveTo(bx-.5*u,by+(dy+.14)*u,bx-.3*u,by+dy*u); g.moveTo(bx+1.05*u,by+dy*u); g.quadraticCurveTo(bx+.5*u,by+(dy+.14)*u,bx+.3*u,by+dy*u); g.stroke(); }
    g.restore();
  } else if(c.pattern==="spots"){
    g.save(); g.beginPath(); g.ellipse(bx,by,.98*u,1.0*u,0,0,Math.PI*2); g.clip();
    const sc=mixc(rgb2,[0,0,0],.6);
    [[-.55,-.35,.2],[.5,-.5,.16],[.6,.2,.22],[-.62,.3,.18],[.1,.75,.15]].forEach(a=>ell(g,bx+a[0]*u,by+a[1]*u,a[2]*u,a[2]*u,sc,{flat:true}));
    g.restore();
  }
  g.restore();
  // syal / dasi di badan
  if(c.accessory==="scarf"){ g.save(); g.lineCap="round"; g.strokeStyle=rgbs(c.accessory_rgb); g.lineWidth=.3*u; g.beginPath(); g.arc(bx,by-.72*u,.62*u,Math.PI*.12,Math.PI*.88); g.stroke(); ell(g,bx+.35*u,by-.3*u,.15*u,.35*u,shade(c.accessory_rgb,.8),{rot:.15}); g.restore(); }
  if(c.accessory==="bowtie"){ const a=c.accessory_rgb; ell(g,bx-.2*u,by-.62*u,.2*u,.13*u,a,{rot:.3}); ell(g,bx+.2*u,by-.62*u,.2*u,.13*u,a,{rot:-.3}); ell(g,bx,by-.62*u,.08*u,.08*u,shade(a,.7)); }
  // lengan
  const raise=p.arm||0, swing=Math.sin((p.t||0)*7)*(p.energy||0)*.5;
  for(const sx of [-1,1]){
    g.save(); g.translate(bx+sx*.92*u,by-.15*u);
    const ang=sx*(.35+raise*2.1+swing*sx*.0)+ (raise?Math.sin((p.t||0)*10)*.25*sx:swing*sx);
    g.rotate(ang);
    if(sp.limb==="wing"){ ell(g,sx*.05*u,.4*u,.2*u,.52*u,mixc(rgb,[120,70,20],.12)); }
    else { ell(g,0,.38*u,.22*u,.48*u,limbC); ell(g,0,.78*u,.2*u,.2*u,tt?rgb2:mixc(limbC,[255,255,255],.1)); }
    g.restore();
  }
  // kepala
  const hy=by-.98*u+(p.nod||0)*.05*u;
  g.save(); g.translate(bx,hy+.55*u); g.rotate(p.tilt||0); g.translate(0,-.55*u);
  const H=(a,b)=>[a*u,b*u];
  // telinga belakang
  const earWig=Math.sin((p.t||0)*8)*.12*(p.energy||0);
  for(const sx of [-1,1]){
    if(sp.ears==="round"){ ell(g,sx*.7*u,-.62*u,.3*u,.3*u,limbC); ell(g,sx*.7*u,-.6*u,.17*u,.17*u,tt?rgb2:rgb2); }
    else if(sp.ears==="long"){ g.save(); g.translate(sx*.35*u,-.7*u); g.rotate(sx*(.18+earWig)); ell(g,0,-.65*u,.22*u,.78*u,rgb); ell(g,0,-.65*u,.12*u,.58*u,[255,160,180]); g.restore(); }
    else if(sp.ears==="tri"){ g.save(); g.translate(sx*.55*u,-.62*u); g.rotate(sx*(.35+earWig)); g.fillStyle=rgbs(rgb); g.beginPath(); g.moveTo(-.28*u,.1*u); g.lineTo(0,-.55*u); g.lineTo(.28*u,.1*u); g.closePath(); g.fill(); g.fillStyle="rgb(255,160,180)"; g.beginPath(); g.moveTo(-.15*u,.06*u); g.lineTo(0,-.38*u); g.lineTo(.15*u,.06*u); g.closePath(); g.fill(); g.restore(); }
    else if(sp.ears==="pig"){ g.save(); g.translate(sx*.55*u,-.65*u); g.rotate(sx*(.7+earWig)); g.fillStyle=rgbs(rgb2); g.beginPath(); g.moveTo(-.25*u,.1*u); g.lineTo(0,-.4*u); g.lineTo(.25*u,.1*u); g.closePath(); g.fill(); g.restore(); }
    else if(sp.ears==="side"){ g.save(); g.translate(sx*.9*u,-.15*u); g.rotate(sx*(.5+earWig)); ell(g,0,0,.4*u,.17*u,rgb2); g.restore(); }
    else if(sp.ears==="floppy"){ g.save(); g.translate(sx*.82*u,-.4*u); g.rotate(sx*(-.25+earWig)); ell(g,0,.3*u,.22*u,.5*u,tt?rgb2:shade(rgb,.62)); g.restore(); }
  }
  ell(g,0,0,.98*u,.88*u,rgb);
  if(sp.wool){ for(const [a,b] of [[0,-.82],[-.45,-.74],[.45,-.74],[-.2,-.9],[.2,-.9]]) ell(g,a*u,b*u,.28*u,.26*u,rgb); ell(g,0,.12*u,.72*u,.66*u,rgb2); }
  if(sp.tuft){ for(const a of [-.3,0,.3]) ell(g,a*u,-.92*u,.1*u,.24*u,rgb,{rot:a}); }
  if(c.species==="duck"){ ell(g,0,-.9*u,.11*u,.2*u,rgb,{rot:.2}); }
  // bercak mata
  if(c.pattern==="patch"){ for(const sx of [-1,1]) ell(g,sx*.4*u,-.02*u,.27*u,.32*u,mixc(rgb2,[0,0,0],.55),{rot:sx*.4}); }
  // pipi
  for(const sx of [-1,1]) { g.save(); g.globalAlpha=.55; ell(g,sx*.66*u,.28*u,.17*u,.11*u,[255,110,130],{flat:true}); g.restore(); }
  // mata
  const bl=p.blink||0;
  for(const sx of [-1,1]){
    const ex=sx*.37*u, ey=-.02*u, look=(p.look||0)*.05*u;
    g.save(); g.translate(ex,ey); g.scale(1,Math.max(.08,1-bl));
    ell(g,0,0,.2*u,.24*u,[255,255,255],{flat:true});
    ell(g,look,.02*u,.15*u,.19*u,c.eye);
    ell(g,look,.03*u,.09*u,.12*u,[5,5,8],{flat:true});
    ell(g,look-.05*u,-.06*u,.05*u,.05*u,[255,255,255],{flat:true});
    ell(g,look+.05*u,.07*u,.022*u,.022*u,[255,255,255],{flat:true});
    g.restore();
    if(c.lashes){ g.strokeStyle="#111"; g.lineWidth=.03*u; g.lineCap="round"; for(const a of [-.5,0,.5]){ g.beginPath(); g.moveTo(ex+sx*.16*u,ey-.12*u); g.lineTo(ex+sx*(.24+Math.abs(a)*.04)*u,ey-.2*u+a*.1*u); g.stroke(); } }
    // alis
    g.strokeStyle=rgbs(shade(rgb,.5)); g.lineWidth=.045*u; g.lineCap="round"; g.beginPath(); g.moveTo(ex-.13*u,ey-.34*u-(p.brow||0)*.06*u); g.quadraticCurveTo(ex,ey-.4*u-(p.brow||0)*.08*u,ex+.13*u,ey-.34*u-(p.brow||0)*.06*u); g.stroke();
  }
  const m=Math.max(0,Math.min(1,p.mouth||0));
  if(sp.kind==="beak"){
    ell(g,0,.3*u,.3*u,.14*u,rgb2);                       // paruh atas
    if(m>.05) ell(g,0,.3*u+m*.1*u,.22*u,.1*u+m*.07*u,[120,25,35],{flat:true});
    ell(g,0,.4*u+m*.14*u,.24*u,.09*u,mixc(rgb2,[0,0,0],.1)); // paruh bawah
  } else {
    const nz=sp.nose;
    ell(g,0,.32*u,.4*u,.3*u,c.species==="pig"?rgb2:(sp.wool?rgb2:mixc(rgb,[rgb2[0],rgb2[1],rgb2[2]],.75)));
    if(nz==="pig"){ ell(g,0,.36*u,.3*u,.2*u,rgb2); ell(g,-.09*u,.36*u,.04*u,.07*u,[90,30,40],{flat:true}); ell(g,.09*u,.36*u,.04*u,.07*u,[90,30,40],{flat:true}); }
    else if(nz==="tri"){ g.fillStyle="rgb(255,120,140)"; g.beginPath(); g.moveTo(-.07*u,.2*u); g.lineTo(.07*u,.2*u); g.lineTo(0,.28*u); g.fill(); }
    else if(nz==="heart"){ ell(g,0,.22*u,.07*u,.05*u,[255,120,150],{flat:true}); }
    else ell(g,0,.2*u,.1*u,.07*u,[25,15,20]);
    // mulut
    g.strokeStyle="#4a1a22"; g.lineWidth=.04*u; g.lineCap="round";
    if(m>.05){ ell(g,0,.46*u,.15*u,.04*u+m*.14*u,[110,20,35],{flat:true}); if(m>.35) ell(g,0,.5*u+m*.08*u,.08*u,.05*u,[255,100,120],{flat:true}); }
    else { g.beginPath(); g.moveTo(-.12*u,.42*u); g.quadraticCurveTo(-.06*u,.5*u,0,.4*u); g.quadraticCurveTo(.06*u,.5*u,.12*u,.42*u); g.stroke(); }
    if(sp.whisk){ g.strokeStyle="rgba(255,255,255,.85)"; g.lineWidth=.02*u; for(const sx of [-1,1]) for(const k of [-.1,0,.1]){ g.beginPath(); g.moveTo(sx*.3*u,.28*u+k*u*.5); g.lineTo(sx*.75*u,.22*u+k*u*1.3); g.stroke(); } }
  }
  // aksesori kepala
  const a=c.accessory_rgb, A=c.accessory;
  if(A==="bow"){ ell(g,.46*u,-.72*u,.2*u,.13*u,a,{rot:-.5}); ell(g,.78*u,-.62*u,.2*u,.13*u,a,{rot:.4}); ell(g,.62*u,-.68*u,.07*u,.07*u,shade(a,.7)); }
  if(A==="party_hat"){ g.fillStyle=rgbs(a); g.beginPath(); g.moveTo(-.38*u,-.7*u); g.lineTo(0,-1.55*u); g.lineTo(.38*u,-.7*u); g.closePath(); g.fill(); ell(g,0,-1.58*u,.09*u,.09*u,[255,214,60]); for(const [dx,dy] of [[-.08,-1.0],[.1,-1.2],[.05,-.85]]) ell(g,dx*u,dy*u,.05*u,.05*u,[255,255,255],{flat:true}); }
  if(A==="straw_hat"){ ell(g,0,-.72*u,1.2*u,.2*u,[242,205,115]); ell(g,0,-.95*u,.62*u,.38*u,[242,205,115]); g.fillStyle=rgbs(a); g.fillRect(-.62*u,-.9*u,1.24*u,.13*u); }
  if(A==="glasses"){ g.strokeStyle=rgbs(a); g.lineWidth=.05*u; for(const sx of [-1,1]){ g.beginPath(); g.ellipse(sx*.37*u,-.02*u,.27*u,.28*u,0,0,Math.PI*2); g.stroke(); } g.beginPath(); g.moveTo(-.1*u,-.02*u); g.lineTo(.1*u,-.02*u); g.stroke(); }
  if(A==="flower_crown"){ const cols=[[255,100,150],[255,230,80],[255,255,255],[200,130,255]]; for(let i=0;i<7;i++){ const th=Math.PI*(1.05+i*.15); ell(g,Math.cos(th)*.82*u,Math.sin(th)*.78*u,.12*u,.12*u,cols[i%4]); ell(g,Math.cos(th)*.82*u,Math.sin(th)*.78*u,.04*u,.04*u,[255,190,50],{flat:true}); } }
  if(A==="crown"){ g.fillStyle="rgb(255,200,50)"; g.beginPath(); g.moveTo(-.4*u,-.72*u); g.lineTo(-.4*u,-1.1*u); g.lineTo(-.2*u,-.9*u); g.lineTo(0,-1.2*u); g.lineTo(.2*u,-.9*u); g.lineTo(.4*u,-1.1*u); g.lineTo(.4*u,-.72*u); g.closePath(); g.fill(); ell(g,0,-.85*u,.06*u,.06*u,a,{flat:true}); }
  g.restore(); g.restore();
}

/* karakter acak untuk "buat sendiri" */
function randomCard(species){
  const keys=Object.keys(SPECIES); const sp=species||keys[Math.floor(Math.random()*keys.length)];
  const base=defaultCard(sp);
  const hue=Math.random()*360;
  const hsl=(h,s,l)=>{ s/=100;l/=100; const k=n=>(n+h/30)%12, a=s*Math.min(l,1-l), f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1))); return [f(0)*255,f(8)*255,f(4)*255]; };
  const natural=Math.random()<.45;
  base.rgb = natural?base.rgb:hsl(hue,75,62);
  base.rgb2 = natural?base.rgb2:hsl((hue+30)%360,80,80);
  base.accessory=ACCESSORIES[Math.floor(Math.random()*ACCESSORIES.length)];
  base.accessory_rgb=hsl((hue+180)%360,80,60);
  base.pattern=["none","none","spots","stripes","patch"][Math.floor(Math.random()*5)];
  const names={duck:["Pip","Pop","Dot"],chick:["Chiko","Piyo","Kuku"],bunny:["Bibi","Hoppy","Lulu"],bear:["Bruno","Teddy","Boba"],cat:["Mimi","Kiki","Luna"],dog:["Doggo","Rex","Bella"],pig:["Penny","Pinky","Oink"],lamb:["Wooly","Baa","Fluffy"]};
  base.label=names[sp][Math.floor(Math.random()*3)];
  return base;
}
