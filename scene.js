/* Latar dunia 2D berlapis (parallax): langit, bukit, rumah, jalan, kolam, pohon. */
const TOD = {
  day:    {top:[96,170,255], hor:[200,235,255], ground:[120,200,70],  far:[150,210,150], mid:[110,185,95],  light:1},
  sunset: {top:[100,80,170],  hor:[255,170,110], ground:[150,170,70],  far:[170,130,150], mid:[130,140,90],  light:.85},
  night:  {top:[8,12,48],     hor:[40,48,110],   ground:[40,80,70],    far:[40,50,100],   mid:[35,70,70],   light:.55}
};
function lin(g,x0,y0,x1,y1,stops){ const gr=g.createLinearGradient(x0,y0,x1,y1); stops.forEach(s=>gr.addColorStop(s[0],rgbs(s[1]))); return gr; }
function dimc(c,l){ return c.map(v=>v*l); }

function drawWorld(g,W,H,t,prog,tod,k){
  const T=TOD[tod]||TOD.day, hz=H*.58, sc=k;
  const cam=prog*1500*sc;                    // geser dunia mengikuti lagu
  // langit
  g.fillStyle=lin(g,0,0,0,hz,[[0,T.top],[1,T.hor]]); g.fillRect(0,0,W,hz+2);
  if(tod==="night"){ g.fillStyle="#fff"; for(let i=0;i<70;i++){ const x=(i*977%1000)/1000*W, y=(i*613%1000)/1000*hz*.8; const tw=.5+.5*Math.sin(t*2+i); g.globalAlpha=.4+.6*tw; g.beginPath(); g.arc(x,y,(1+(i%3)*.6)*sc,0,7); g.fill(); } g.globalAlpha=1;
    g.fillStyle="#fff7d6"; g.beginPath(); g.arc(W*.8,hz*.28,34*sc,0,7); g.fill(); g.fillStyle=rgbs(T.top); g.beginPath(); g.arc(W*.8+14*sc,hz*.28-6*sc,30*sc,0,7); g.fill(); }
  else { const sx=W*(tod==="sunset"?.25:.82), sy=tod==="sunset"?hz*.72:hz*.24; const gr=g.createRadialGradient(sx,sy,0,sx,sy,120*sc); gr.addColorStop(0,"rgba(255,240,170,.9)"); gr.addColorStop(1,"rgba(255,240,170,0)"); g.fillStyle=gr; g.fillRect(sx-130*sc,sy-130*sc,260*sc,260*sc); g.fillStyle=tod==="sunset"?"#ffb066":"#fff3a0"; g.beginPath(); g.arc(sx,sy,28*sc,0,7); g.fill(); }
  // awan
  g.fillStyle=tod==="night"?"rgba(120,130,190,.35)":"rgba(255,255,255,.9)";
  for(let i=0;i<5;i++){ const x=((i*430+t*14*sc-cam*.08)%(W+300*sc))-120*sc, y=hz*(.12+.11*(i%3)); for(const [dx,dy,r] of [[0,0,26],[28,-8,32],[58,0,24],[28,8,26]]){ g.beginPath(); g.arc(x+dx*sc,y+dy*sc,r*sc,0,7); g.fill(); } }
  // bukit jauh & tengah
  const hills=(par,col,amp,ph,base)=>{ g.fillStyle=rgbs(col); g.beginPath(); g.moveTo(0,hz+4); for(let x=0;x<=W;x+=20){ const wx=x+cam*par; g.lineTo(x,hz-base*sc-amp*sc*(Math.sin(wx*.004/sc+ph)*.6+Math.sin(wx*.011/sc+ph*2)*.4)); } g.lineTo(W,hz+4); g.closePath(); g.fill(); };
  hills(.15,dimc(T.far,1),42,1,24); hills(.35,dimc(T.mid,1),30,3,6);
  // tanah
  g.fillStyle=lin(g,0,hz,0,H,[[0,T.ground],[1,dimc(T.ground,.78)]]); g.fillRect(0,hz,W,H-hz);
  // pohon (par .6)
  for(let i=0;i<9;i++){ const wx=i*520*sc-120*sc, x=wx-cam*.6; const xx=((x%(5200*sc))+5200*sc)%(5200*sc)-300*sc; if(xx<-150*sc||xx>W+150*sc) continue; const y=hz+10*sc; g.fillStyle=rgbs(dimc([110,75,45],T.light)); g.fillRect(xx-9*sc,y-70*sc,18*sc,80*sc); for(const [dx,dy,r] of [[0,-100,48],[-34,-72,34],[34,-72,34]]){ ell(g,xx+dx*sc,y+dy*sc,r*sc,r*sc,dimc(i%2?[60,160,70]:[80,185,80],T.light)); } if(i%3===0) for(const [dx,dy] of [[-20,-95],[26,-80],[0,-120]]) ell(g,xx+dx*sc,y+dy*sc,5*sc,5*sc,[235,50,50],{flat:true}); }
  // rumah (par 1) di dunia x=250
  const hx=250*sc-cam; if(hx>-260*sc&&hx<W+260*sc){ const y=hz+70*sc, L=T.light;
    g.fillStyle=rgbs(dimc([255,230,170],L)); g.fillRect(hx-110*sc,y-120*sc,220*sc,120*sc);
    g.fillStyle=rgbs(dimc([200,70,60],L)); g.beginPath(); g.moveTo(hx-135*sc,y-118*sc); g.lineTo(hx,y-215*sc); g.lineTo(hx+135*sc,y-118*sc); g.closePath(); g.fill();
    g.fillStyle=rgbs(dimc([160,70,50],L)); g.fillRect(hx+55*sc,y-205*sc,26*sc,50*sc);
    g.fillStyle=rgbs(dimc([140,85,50],L)); g.fillRect(hx-70*sc,y-78*sc,50*sc,78*sc);
    g.fillStyle=tod==="night"?"#ffe27a":"#bfe6ff"; g.fillRect(hx+20*sc,y-95*sc,56*sc,50*sc); g.strokeStyle="#fff"; g.lineWidth=4*sc; g.strokeRect(hx+20*sc,y-95*sc,56*sc,50*sc); g.beginPath(); g.moveTo(hx+48*sc,y-95*sc); g.lineTo(hx+48*sc,y-45*sc); g.stroke();
    for(let i=0;i<5;i++) ell(g,hx+24*sc+i*11*sc,y-38*sc,5*sc,5*sc,[[255,100,150],[255,220,70],[190,120,255]][i%3],{flat:true});
    // pagar
    g.fillStyle=rgbs(dimc([245,236,215],L)); for(let i=0;i<9;i++) g.fillRect(hx-210*sc+i*20*sc,y-34*sc,10*sc,38*sc); g.fillRect(hx-212*sc,y-24*sc,180*sc,6*sc); }
  // jalan setapak
  g.fillStyle=rgbs(dimc([214,180,120],T.light)); g.beginPath(); g.moveTo(0,H*.8); g.quadraticCurveTo(W*.5,H*.7,W,H*.78); g.lineTo(W,H*.96); g.quadraticCurveTo(W*.5,H*.9,0,H*.98); g.closePath(); g.fill();
  // kolam di dunia x=1150..1750
  const px0=1150*sc-cam, pw=700*sc; if(px0<W+50*sc&&px0+pw>-50*sc){ const cx=px0+pw/2, cy=hz+95*sc;
    g.fillStyle=rgbs(dimc([120,100,70],T.light)); g.beginPath(); g.ellipse(cx,cy,pw/2+14*sc,92*sc,0,0,7); g.fill();
    g.fillStyle=lin(g,0,cy-80*sc,0,cy+80*sc,[[0,dimc([110,200,245],T.light)],[1,dimc([40,130,205],T.light)]]); g.beginPath(); g.ellipse(cx,cy,pw/2,82*sc,0,0,7); g.fill();
    g.strokeStyle="rgba(255,255,255,.45)"; g.lineWidth=2*sc; for(let i=0;i<7;i++){ const rx=cx+Math.sin(t*.8+i*2)*pw*.3, ry=cy+Math.cos(t*.6+i)*40*sc, r=(14+((t*14+i*9)%26))*sc; g.globalAlpha=1-((t*14+i*9)%26)/26; g.beginPath(); g.ellipse(rx,ry,r,r*.4,0,0,7); g.stroke(); } g.globalAlpha=1;
    for(let i=0;i<4;i++) ell(g,cx-pw*.3+i*pw*.2,cy+(i%2?18:-22)*sc,22*sc,8*sc,[80,170,80]);
    for(let i=0;i<6;i++){ const rx=px0+20*sc+i*24*sc, ry=cy+78*sc; g.strokeStyle="#5b8a3a"; g.lineWidth=3*sc; g.beginPath(); g.moveTo(rx,ry); g.lineTo(rx+Math.sin(t+i)*4*sc,ry-52*sc-(i%3)*10*sc); g.stroke(); if(i%2) ell(g,rx+Math.sin(t+i)*4*sc,ry-56*sc-(i%3)*10*sc,4*sc,10*sc,[110,70,40]); } }
  // rumput dekat
  g.strokeStyle=rgbs(dimc([70,150,50],T.light)); g.lineWidth=2*sc; for(let i=0;i<60;i++){ const x=((i*173)%1000)/1000*W, y=hz+((i*91)%100)/100*(H-hz); g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.sin(t*2+i)*2*sc,y-9*sc); g.stroke(); }
  // bunga
  for(let i=0;i<14;i++){ const x=(((i*331)%1000)/1000*W*1.4-cam*.9%W+W*2)%W, y=hz+30*sc+((i*57)%100)/100*(H-hz-40*sc); ell(g,x,y,5*sc,5*sc,[[255,110,160],[255,230,80],[255,255,255],[190,130,255]][i%4],{flat:true}); }
  // kupu-kupu & kunang-kunang
  if(tod==="night"){ for(let i=0;i<12;i++){ const x=((i*211+Math.sin(t*.5+i)*60)%W+W)%W, y=hz+((i*83)%100)/100*(H-hz)*.9+Math.cos(t*.7+i)*14*sc; g.globalAlpha=.5+.5*Math.sin(t*3+i); ell(g,x,y,4*sc,4*sc,[230,255,100],{flat:true}); g.globalAlpha=1; } }
  else { for(let i=0;i<3;i++){ const x=W*(.2+.3*i)+Math.sin(t*.6+i*2)*80*sc, y=hz*.8+Math.cos(t*.9+i)*30*sc, fl=Math.abs(Math.sin(t*14+i)); ell(g,x-5*sc,y,6*sc*fl+1,8*sc,[255,150,60],{flat:true,rot:-.5}); ell(g,x+5*sc,y,6*sc*fl+1,8*sc,[255,150,60],{flat:true,rot:.5}); } }
  if(tod==="sunset"){ g.fillStyle="rgba(255,130,60,.12)"; g.fillRect(0,0,W,H); }
  if(tod==="night"){ g.fillStyle="rgba(10,20,80,.18)"; g.fillRect(0,0,W,H); }
}
