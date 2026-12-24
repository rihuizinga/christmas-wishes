// The letter: a parchment that unrolls and an old crown-nib dip pen that writes on it by itself, in starry ink.
// The words are set in Great Vibes. Each line is thinned to its centre line, and the pen follows that, stroke by stroke.
window.Letter=()=>{
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},out=x=>1-Math.pow(1-cl(x),3);
const FONT='"Great Vibes","Snell Roundhand","Segoe Script",cursive';
let seed=1;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const OPEN=1.9,TAIL=1.5;let key='',box,D=1,lines=[],paper,ink,mask,live,hot,stars=[],pts=null,done=0,pic=null,picBox,total=6,pen,penS,G={};

/* ---- paper ---- */
function edge(q,w,h,o,j){q.beginPath();const p=[],n=v=>(Math.sin(v*.21+o)*.5+Math.sin(v*.53+o*2)*.3+(rnd()-.5)*.9)*j;for(let x=0;x<w;x+=5)p.push([x,n(x)+j]);for(let y=0;y<h;y+=5)p.push([w-j+n(y+90),y]);for(let x=w;x>0;x-=5)p.push([x,h-j+n(x+40)]);for(let y=h;y>0;y-=5)p.push([j+n(y+200),y]);p.forEach((a,i)=>i?q.lineTo(...a):q.moveTo(...a));q.closePath()}
function makePaper(w,h){seed=9;const c=cv(w*D,h*D),q=c.getContext('2d');q.scale(D,D);edge(q,w,h,1,2.6);q.save();q.clip();let g=q.createLinearGradient(0,0,w,h);g.addColorStop(0,'#f3e3bb');g.addColorStop(.5,'#ecd8a8');g.addColorStop(1,'#e2c78e');q.fillStyle=g;q.fillRect(0,0,w,h);
 for(let i=0;i<26;i++){const x=rnd()*w,y=rnd()*h,r=20+rnd()*Math.min(w,h)*.35;g=q.createRadialGradient(x,y,0,x,y,r);const d=rnd()<.5;g.addColorStop(0,d?'rgba(168,112,44,.10)':'rgba(255,246,214,.20)');g.addColorStop(1,'rgba(200,150,80,0)');q.fillStyle=g;q.fillRect(0,0,w,h)}
 for(let i=0;i<w*h/90;i++){q.strokeStyle=rnd()<.5?'rgba(120,78,30,.10)':'rgba(255,250,225,.18)';q.lineWidth=.6;const x=rnd()*w,y=rnd()*h,a=rnd()*6.3,l=3+rnd()*9;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+Math.cos(a)*l*.5+rnd()*2,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);q.stroke()}
 for(const y of[h*.34,h*.67]){g=q.createLinearGradient(0,y-7,0,y+7);g.addColorStop(0,'rgba(120,76,28,0)');g.addColorStop(.48,'rgba(120,76,28,.15)');g.addColorStop(.52,'rgba(255,248,220,.35)');g.addColorStop(1,'rgba(255,248,220,0)');q.fillStyle=g;q.fillRect(0,y-7,w,14)}
 q.restore();q.save();seed=9;edge(q,w,h,1,2.6);q.clip();for(const[lw,a]of[[34,.10],[18,.15],[8,.24],[3,.4]]){q.strokeStyle=`rgba(112,62,18,${a})`;q.lineWidth=lw;seed=9;edge(q,w,h,1,2.6);q.stroke()}q.restore();
 // a fine double rule with corner curls, as on old writing paper
 q.strokeStyle='rgba(134,84,28,.42)';q.lineWidth=.9;const m=11;for(const e of[m,m+3.5]){q.beginPath();const r=15;q.moveTo(e+r,e);q.lineTo(w-e-r,e);q.quadraticCurveTo(w-e-r,e+r,w-e,e+r);q.lineTo(w-e,h-e-r);q.quadraticCurveTo(w-e-r,h-e-r,w-e-r,h-e);q.lineTo(e+r,h-e);q.quadraticCurveTo(e+r,h-e-r,e,h-e-r);q.lineTo(e,e+r);q.quadraticCurveTo(e+r,e+r,e+r,e);q.stroke()}
 return c}

/* ---- the words ---- */
const mctx=cv(4,4).getContext('2d');
const wide=(t,s)=>{mctx.font=`${s}px ${FONT}`;return mctx.measureText(t).width};
function wrap(t,s,w){const o=[''];for(const x of t.split(/\s+/)){const a=(o[o.length-1]+' '+x).trim();if(wide(a,s)>w&&o[o.length-1])o.push(x);else o[o.length-1]=a}return o.filter(Boolean)}
function set(st,x,y,w,h){let best=null;for(let k=1;k>.3;k*=.95){const gs=Math.min(86,w*.31)*k,ms=Math.max(16.5,Math.min(36,gs*.56)),fs=ms*.95,L=[];let yy=0;if(st.to){L.push({t:'For '+st.to,s:Math.min(fs,fs*w/wide('For '+st.to,fs)),dy:yy+fs*.95,k:0});yy+=fs*1.35}
  const gl=st.greet.trim()?wrap(st.greet,gs,w):[],big=Math.max(...gl.map(l=>wide(l,gs)));for(const l of gl){L.push({t:l,s:gs*Math.min(1,w/big),dy:yy+gs*.86,k:1});yy+=gs*1.02}
  const flourish=()=>{yy+=gs*.12;L.push({swash:1,s:gs,dy:yy+gs*.12,k:2,w:Math.min(w*.62,gs*4.6)});yy+=gs*.42};if(gl.length)flourish();
  const ml=st.msg.trim()?wrap(st.msg,ms,w):[];for(const l of ml){L.push({t:l,s:Math.min(ms,ms*w/wide(l,ms)),dy:yy+ms*.9,k:3});yy+=ms*1.16}
  // own handwriting or a drawing: as large as the room allows
  let ok=true;if(st.ink&&st.ink.length){const P=st.ink.flat(),X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X),y0=Math.min(...Y),bw=Math.max(12,Math.max(...X)-x0),bh=Math.max(8,Math.max(...Y)-y0),gap=yy?ms*.45:0,want=Math.min((w-8)/bw,w/230*1.7),room=(h-yy-gap-6-(st.by?ms*(st.sig&&st.sig.length?3.1:2.2):0))/bh,sc=Math.max(.25,Math.min(want,room));ok=sc>=want*.72;L.push({ink:st.ink,sc,x0,y0,bw,bh,k:4,s:ms,w:bw*sc,dy:yy+gap+3});yy+=gap+bh*sc+6}
  else if(!gl.length&&!st.by)flourish();
  // the signature, in the middle under everything else
  if(st.by&&st.sig&&st.sig.length){const P=st.sig.flat(),X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X),y0=Math.min(...Y),bw=Math.max(12,Math.max(...X)-x0),bh=Math.max(6,Math.max(...Y)-y0),sc=Math.min(w*.6/bw,ms*2.6/bh,1.6);yy+=ms*.35;L.push({ink:st.sig,sc,x0,y0,bw,bh,k:5,s:ms,w:bw*sc,dy:yy});yy+=bh*sc+4}
  else if(st.by){const z=Math.min(ms*1.55,(w*.8)*ms/wide(st.by,ms));yy+=ms*.25;L.push({t:st.by,s:z,dy:yy+z*.85,k:5});yy+=z*1.2}
  best={L,yy};if(yy<=h&&ok||ms<=15.5&&gs<28)break}
 // still too tall for a small sheet: make everything a little smaller, so that nothing falls off
 if(best.yy>h){const f=h/best.yy;best.yy=h;for(const l of best.L){l.s*=f;l.dy*=f;if(l.w)l.w*=f;if(l.sc)l.sc*=f}}
 const o=y+Math.max(0,(h-best.yy)/2);return best.L.map(l=>{const wd=l.swash||l.ink?l.w:wide(l.t,l.s);return{...l,w:wd,x:x+(w-wd)/2,y:o+l.dy}})}
function swash(l,n=150){const a=l.w/2,h=l.s*.17,cx=l.x+a,B=[[-a,0,-a*.55,-h*1.7,-a*.25,h*1.5,0,h*.2],[0,h*.2,a*.13,-h*.9,a*.02,-h*1.7,0,-h*1.1],[0,-h*1.1,-a*.02,-h*1.7,-a*.13,-h*.9,0,h*.2],[0,h*.2,a*.25,h*1.5,a*.55,-h*1.7,a,0]],p=[];for(let i=0;i<=n;i++){const u=i/n*3.9999,b=B[u|0],t=u%1,m=1-t,f=j=>m*m*m*b[j]+3*m*m*t*b[j+2]+3*m*t*t*b[j+4]+t*t*t*b[j+6];p.push([cx+f(0),l.y+f(1),.45+1.15*Math.sin(PI*i/n)*(.55+.45*Math.sin(i*.12))])}return p}

/* your own strokes as a smooth line of dots, a little thicker on the way down like a real nib */
function hand(l,step=.7){const O=[],r=l.k===5?cl(l.sc*.5,.6,.95):cl(l.sc*.6,.45,1.3),U=p=>[l.x+(p[0]-l.x0)*l.sc,l.y+(p[1]-l.y0)*l.sc];for(const s of l.ink){// even out the steps of the drawing grid, but leave real corners alone
  let S=s;for(let z=0;z<2;z++)S=S.map((p,i)=>{const a=S[i-1],b=S[i+1];if(!a||!b)return p;const u=[p[0]-a[0],p[1]-a[1]],v=[b[0]-p[0],b[1]-p[1]],c=(u[0]*v[0]+u[1]*v[1])/((Math.hypot(...u)*Math.hypot(...v))||1);return c<.35?p:[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]});const P=S.map(U);if(P.length<2){O.push([...P[0],r*1.25,1],[P[0][0]+.3,P[0][1],r*1.25,0]);continue}let first=1,w=r;for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step)),to=r*(.86+.34*cl((c[1]-b[1])/(Math.hypot(c[0]-b[0],c[1]-b[1])||1)));for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);w+=(to-w)*.12;O.push([f(0),f(1),w,first]);first=0}}O.push([...P[P.length-1],w,0])}return O}
/* thin a drawn line of writing to one-pixel strokes, then walk them the way a hand would */
function trace(l){if(l.ink)return hand(l,1.4);if(l.swash)return swash(l).map((p,i)=>[...p,i?0:1]);
 const E=l.k===1||l.k===5?84:46,z=E/l.s,pad=Math.ceil(E*.75),W=Math.ceil(l.w*z)+pad*2,H=Math.ceil(E*1.9),by=Math.round(E*1.2),c=cv(W,H),q=c.getContext('2d',{willReadFrequently:true});q.font=`${E}px ${FONT}`;q.fillText(l.t,pad,by);const a=q.getImageData(0,0,W,H).data,b=new Uint8Array(W*H),d=new Float32Array(W*H);let on=[];
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(a[i*4+3]>95){b[i]=1;on.push(i)}}
 for(const i of on)d[i]=99;for(const i of on)d[i]=Math.min(d[i],d[i-1]+1,d[i-W]+1,d[i-W-1]+1.4,d[i-W+1]+1.4);for(let k=on.length;k--;){const i=on[k];d[i]=Math.min(d[i],d[i+1]+1,d[i+W]+1,d[i+W+1]+1.4,d[i+W-1]+1.4)}
 const N=[-W,-W+1,1,W+1,W,W-1,-1,-W-1];for(let go=1;go;){go=0;for(const s of[0,1]){const rm=[];for(const i of on){const p=N.map(n=>b[i+n]);let A=0,B=0;for(let k=0;k<8;k++){B+=p[k];if(!p[k]&&p[(k+1)%8])A++}if(A===1&&B>1&&B<7&&(s?!(p[0]&&p[2]&&p[6])&&!(p[0]&&p[4]&&p[6]):!(p[0]&&p[2]&&p[4])&&!(p[2]&&p[4]&&p[6])))rm.push(i)}if(rm.length){go=1;for(const i of rm)b[i]=0;on=on.filter(i=>b[i])}}}
 on.sort((i,j)=>i%W-j%W);const O=[],left=new Set(on),deg=i=>N.reduce((s,n)=>s+b[i+n],0);let first=0;
 while(left.size){// next stroke: the leftmost open end that is near the pen
  let best=-1,bs=1e9;const L=O[O.length-1];while(first<on.length&&!left.has(on[first]))first++;const x0=on[first]%W;for(let k=first;k<on.length;k++){const i=on[k],x=i%W;if(x>x0+E*.5)break;if(!left.has(i))continue;const y=(i/W)|0,s=(x-x0)*1.6+(deg(i)<2?0:E*.22)+(L?Math.hypot(x-L[0],y-L[1])*.5:0);if(s<bs){bs=s;best=i}}
  let i=best,vx=1,vy=-.3,n=0;const start=O.length;while(i>=0){left.delete(i);const x=i%W,y=(i/W)|0;O.push([x,y,d[i],n?0:1]);n++;const b0=O[Math.max(start,O.length-7)];if(n>2){vx=x-b0[0];vy=y-b0[1]}const vl=Math.hypot(vx,vy)||1;let nx=-1,ns=-9;for(const m of N){const j=i+m;if(!left.has(j))continue;const dx=j%W-x,dy=((j/W)|0)-y,s=(dx*vx+dy*vy)/vl/Math.hypot(dx,dy);if(s>ns){ns=s;nx=j}}i=nx}}
 return O.map(p=>[l.x+(p[0]-pad+.5)/z,l.y+(p[1]-by+.5)/z,(p[2]+.9)/z,p[3]])}

function layout(b,st,colors,image,dpr){const k=JSON.stringify([b,st.to,st.greet,st.msg,st.dr,st.by,st.ns?'':st.sg,colors,dpr,image?image.src+st.fr:0,document.fonts?document.fonts.check(`20px "Great Vibes"`):1]);if(k===key)return;key=k;box=b;D=dpr;pts=null;done=0;pic=image;G.fr=st.fr|0;const{w,h}=b,m=Math.max(22,w*.065),mt=Math.max(20,h*.06);let x=m,y=mt,tw=w-m*2,th=h-mt*2;picBox=null;
 if(image){const as=cl(image.width/image.height,.72,1.45);if(tw/th>1.05){let pw=Math.min(tw*.4,(th-6)*as),ph=pw/as;picBox={x:x+2,y:y+(th-ph)/2,w:pw,h:ph};x+=pw+16;tw-=pw+16}else{let ph=Math.min(th*.42,tw*.8/as),pw=ph*as;picBox={x:x+(tw-pw)/2,y:y+4,w:pw,h:ph};y+=ph+18;th-=ph+18}}
 paper=makePaper(w,h);lines=set(st,x,y,tw,th);ink=cv(w*D,h*D);mask=cv(w*D,h*D);live=cv(w*D,h*D);hot=cv(w*D,h*D);let q=ink.getContext('2d');q.scale(D,D);q.fillStyle='#000';
 for(const l of lines){if(l.ink){for(const p of hand(l,.3)){q.beginPath();q.arc(p[0],p[1],p[2],0,7);q.fill()}}else if(l.swash){for(const p of swash(l,420)){q.beginPath();q.arc(p[0],p[1],p[2],0,7);q.fill()}}else{q.font=`${l.s}px ${FONT}`;q.fillText(l.t,l.x,l.y);q.lineWidth=l.s*.012;q.strokeText(l.t,l.x,l.y)}}
 const A=q.getImageData(0,0,ink.width,ink.height).data;stars=[];seed=5;for(let i=0;i<60000&&stars.length<130;i++){const X=rnd()*ink.width|0,Y=rnd()*ink.height|0;if(A[(Y*ink.width+X)*4+3]>200){const big=lines.some(l=>l.k===1&&Y/D<l.y+l.s*.3&&Y/D>l.y-l.s);if(big||rnd()<.35)stars.push([X/D,Y/D,rnd()*9,(big?.6:.15)+rnd()*(big?.9:.4)])}}
 // night sky inside the letters
 q.globalCompositeOperation='source-in';const g=q.createLinearGradient(0,0,w,h);g.addColorStop(0,colors[0]);g.addColorStop(.5,colors[1]);g.addColorStop(1,colors[0]);q.fillStyle=g;q.fillRect(0,0,w,h);q.globalCompositeOperation='source-atop';for(let i=0;i<w*h/16;i++){const r=.2+rnd()*.38;q.fillStyle=rnd()<.6?'rgba(255,236,186,.75)':'rgba(190,214,255,.7)';q.beginPath();q.arc(rnd()*w,rnd()*h,r,0,7);q.fill()}
 // when each line is written
 let t=OPEN;for(const l of lines){if(l.ink){let d=0;for(const s of l.ink){d+=9;s.forEach((p,i)=>i&&(d+=Math.hypot(p[0]-s[i-1][0],p[1]-s[i-1][1])))}l.t0=t;l.dt=cl(d/230,1.2,9);t+=l.dt+.12;continue}const n=l.swash?1:[...l.t].length;l.t0=t;l.dt=l.swash?.75:l.k===1||l.k===5?Math.max(1.3,n*.17):Math.max(.5,n*.062);t+=l.dt+.12}total=t;pen=pen||makePen();if(pen.D!==D)pen=makePen()}
function points(){if(pts)return;pts=[];for(const l of lines){const a=trace(l);let len=0;const c=a.map((p,i)=>len+=i?Math.min(6,Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1]))+(p[3]?2:0):0);a.forEach((p,i)=>pts.push([p[0],p[1],p[2],p[3],l.t0+l.dt*c[i]/(len||1)]))}}

/* ---- the pen: gold crown nib, lacquered holder, small crown on top. Drawn upright with its point at 0,0. ---- */
function makePen(){const L=232,w=70,c=cv(w*D,(L+30)*D),q=c.getContext('2d');q.scale(D,D);q.translate(w/2,L+24);const G=(a,b,s)=>{const g=q.createLinearGradient(a,0,b,0);s.forEach(([o,k])=>g.addColorStop(o,k));return g},gold=r=>G(-r,r,[[0,'#6d430c'],[.22,'#f7d98a'],[.38,'#fff6d4'],[.55,'#d99a2c'],[.82,'#8a560f'],[1,'#e8b95a']]);
 q.beginPath();q.moveTo(0,0);q.bezierCurveTo(1,-9,3.4,-17,7.6,-27);q.bezierCurveTo(9.4,-33,7,-40,6,-52);q.lineTo(-6,-52);q.bezierCurveTo(-7,-40,-9.4,-33,-7.6,-27);q.bezierCurveTo(-3.4,-17,-1,-9,0,0);q.fillStyle=gold(9);q.fill();q.strokeStyle='#5a360a';q.lineWidth=.5;q.stroke();
 q.strokeStyle='#3a2206';q.lineWidth=.7;q.beginPath();q.moveTo(0,-.5);q.lineTo(0,-23);q.stroke();q.fillStyle='#2a1804';q.beginPath();q.arc(0,-24,1.7,0,7);q.fill();
 const crown=(y,s,f)=>{q.fillStyle=f;q.beginPath();q.moveTo(-5*s,y);q.lineTo(-6*s,y-6*s);q.lineTo(-2.8*s,y-3.2*s);q.lineTo(0,y-7.6*s);q.lineTo(2.8*s,y-3.2*s);q.lineTo(6*s,y-6*s);q.lineTo(5*s,y);q.closePath();q.fill();for(const[a,b]of[[-6,-6.6],[0,-8.3],[6,-6.6]]){q.beginPath();q.arc(a*s,y+b*s,.95*s,0,7);q.fill()}};crown(-33,.8,'#5a340a');
 const body=(y0,r0,y1,r1,f)=>{q.fillStyle=f;q.beginPath();q.moveTo(-r0,y0);q.lineTo(-r1,y1);q.lineTo(r1,y1);q.lineTo(r0,y0);q.fill()};body(-48,6.4,-66,6.8,gold(7));for(const y of[-51,-63]){q.fillStyle='rgba(90,50,8,.6)';q.fillRect(-6.8,y,13.6,1.1)}
 q.beginPath();q.moveTo(-6.6,-66);q.bezierCurveTo(-10.5,-82,-8,-104,-5.4,-128);q.bezierCurveTo(-4.4,-160,-3.4,-190,-2.6,-L+16);q.lineTo(2.6,-L+16);q.bezierCurveTo(3.4,-190,4.4,-160,5.4,-128);q.bezierCurveTo(8,-104,10.5,-82,6.6,-66);q.closePath();q.fillStyle=G(-9,9,[[0,'#1c0306'],[.2,'#7a1220'],[.34,'#f0a0a0'],[.42,'#b01c2e'],[.7,'#5a0a14'],[1,'#22040a']]);q.fill();
 for(const[y,r]of[[-70,8.2],[-126,5.8],[-130,5.6],[-L+20,3.4]]){q.fillStyle=gold(r);q.fillRect(-r,y-1.3,r*2,2.6)}crown(-L+15,.95,gold(6));c.D=D;c.ox=w/2;c.oy=L+24;c.w=w;c.h=L+30;
 penS=cv(c.width+60*D,c.height+60*D);const s=penS.getContext('2d');s.shadowColor='rgba(60,30,5,.9)';s.shadowBlur=9*D;s.shadowOffsetX=5000;s.drawImage(c,30*D-5000,30*D);return c}
function star4(q,x,y,r,a,rot=0){q.save();q.translate(x,y);q.rotate(rot);q.globalAlpha=a;const g=q.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffe9a8');g.addColorStop(1,'rgba(240,170,40,.25)');q.fillStyle=g;q.beginPath();for(let i=0;i<8;i++){const R=i%2?r*.2:r,b=i*PI/4;q.lineTo(Math.cos(b)*R,Math.sin(b)*R)}q.closePath();q.fill();q.restore()}
const glow=(q,x,y,r,a,c='255,190,80')=>{const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)};

/* ---- your picture, in its frame ---- */
function frame(q,b,k){const F=Math.max(8,Math.min(b.w,b.h)*.085),{x,y,w,h}=b,S=[['#6d430c','#f9e3a0','#c98a24','#7a4a0c','#f0c868'],['#2a1208','#8a5230','#5a2c14','#2a1208','#9a6238'],['#5d6876','#ffffff','#aab6c4','#6b7786','#eef4fa']][G.fr]||[];q.save();q.shadowColor='rgba(60,30,5,.6)';q.shadowBlur=14*D;q.shadowOffsetY=5*D;q.fillStyle=S[0];q.fillRect(x,y,w,h);q.restore();
 const side=(p,gx0,gy0,gx1,gy1)=>{const g=q.createLinearGradient(gx0,gy0,gx1,gy1);S.forEach((c,i)=>g.addColorStop(i/(S.length-1),c));q.fillStyle=g;q.beginPath();p.forEach((a,i)=>i?q.lineTo(...a):q.moveTo(...a));q.closePath();q.fill()};const X=x+w,Y=y+h;
 side([[x,y],[X,y],[X-F,y+F],[x+F,y+F]],0,y,0,y+F);side([[x,Y],[X,Y],[X-F,Y-F],[x+F,Y-F]],0,Y-F,0,Y);side([[x,y],[x+F,y+F],[x+F,Y-F],[x,Y]],x,0,x+F,0);side([[X,y],[X-F,y+F],[X-F,Y-F],[X,Y]],X-F,0,X,0);
 q.strokeStyle='rgba(40,18,2,.35)';q.lineWidth=.6;for(const[a,c]of[[[x,y],[x+F,y+F]],[[X,y],[X-F,y+F]],[[x,Y],[x+F,Y-F]],[[X,Y],[X-F,Y-F]]]){q.beginPath();q.moveTo(...a);q.lineTo(...c);q.stroke()}
 const o=F*.52;q.fillStyle=S[1];const bead=(a,c)=>{q.globalAlpha=.85;q.beginPath();q.arc(a,c,F*.11,0,7);q.fill();q.globalAlpha=1},st=F*.42;for(let a=x+o+st;a<X-o-st/2;a+=st){bead(a,y+o);bead(a,Y-o)}for(let a=y+o+st;a<Y-o-st/2;a+=st){bead(x+o,a);bead(X-o,a)}
 for(const[a,c]of[[x+o,y+o],[X-o,y+o],[x+o,Y-o],[X-o,Y-o]]){q.save();q.translate(a,c);q.fillStyle=S[1];for(let i=0;i<4;i++){q.rotate(PI/2);q.beginPath();q.ellipse(F*.24,0,F*.27,F*.15,0,0,7);q.fill()}q.fillStyle=S[3];q.beginPath();q.arc(0,0,F*.14,0,7);q.fill();q.restore()}
 const ix=x+F,iy=y+F,iw=w-F*2,ih=h-F*2,s=Math.max(iw/pic.width,ih/pic.height),sw=iw/s,sh=ih/s;q.fillStyle='#1a1008';q.fillRect(ix,iy,iw,ih);q.globalAlpha=k;q.drawImage(pic,(pic.width-sw)/2,(pic.height-sh)*.4,sw,sh,ix,iy,iw,ih);q.globalAlpha=(1-k)*.8;if(k<1){q.fillStyle='#ffdf96';q.fillRect(ix,iy,iw,ih)}q.globalAlpha=1;
 let g=q.createLinearGradient(ix,iy,ix+iw,iy+ih);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(.3,'rgba(255,255,255,.03)');g.addColorStop(.31,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(ix,iy,iw,ih);q.strokeStyle='rgba(20,8,0,.5)';q.lineWidth=1.4;q.strokeRect(ix,iy,iw,ih)}

/* q: context in page pixels. e: seconds since the letter set off. from: where the star is on screen. */
// loose: it fell out of the album as a folded letter. written: the words are there already
function draw(q,e,t,from,show,calm,loose,written){if(!paper||e<=0||show<.01)return;const{x,y,w,h}=box,f=out(e/.95),o=ss(.8,OPEN-.1,e),hold=1-show;q.save();const cx=x+w/2,cy=y+h/2,sx=from[0]+(cx-from[0])*f,sy=from[1]+(cy-from[1])*f-Math.sin(f*PI)*46+hold*(h+60);q.translate(sx,sy+(calm?0:Math.sin(t*.9)*2.2));q.rotate((1-f)*(loose?.12:2.4)+(calm?0:Math.sin(t*.6)*.006));const sc=loose?.34+.66*f:.08+.92*f;q.scale(sc,sc);q.globalAlpha=cl(e*5);q.translate(-w/2,-h/2);
 const R=8+(1-o)*13,oh=Math.max(R*2,h*o),y0=(h-oh)/2;q.save();q.shadowColor='rgba(0,0,0,.55)';q.shadowBlur=26*D;q.shadowOffsetY=10*D;q.fillStyle='#caa46a';q.fillRect(3,y0+3,w-6,oh-6);q.restore();
 q.save();q.beginPath();q.rect(-4,y0,w+8,oh);q.clip();q.drawImage(paper,0,0,w,h);
 const all=written||e>=total+.1;if(all){q.drawImage(ink,0,0,w,h)}else if(e>OPEN){points();const m=mask.getContext('2d');if(done&&(pts[done-1]||[])[4]>e){done=0}if(!done){m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,mask.width,mask.height)}m.setTransform(D,0,0,D,0,0);m.fillStyle='#000';while(done<pts.length&&pts[done][4]<=e){const p=pts[done++];m.beginPath();m.arc(p[0],p[1],p[2]*1.25+.7,0,7);m.fill()}
  const l=live.getContext('2d');l.globalCompositeOperation='copy';l.drawImage(ink,0,0);l.globalCompositeOperation='destination-in';l.drawImage(mask,0,0);q.drawImage(live,0,0,w,h);
  const H=hot.getContext('2d');H.setTransform(D,0,0,D,0,0);H.globalCompositeOperation='source-over';H.clearRect(0,0,w,h);for(let i=done;i--;){const p=pts[i],a=e-p[4];if(a>1.15)break;H.fillStyle=`rgba(${255},${Math.round(150+80*(1-a))},${Math.round(40+120*(1-a))},${Math.pow(1-a/1.15,1.4)})`;H.beginPath();H.arc(p[0],p[1],p[2]*1.25+.6,0,7);H.fill()}H.setTransform(1,0,0,1,0,0);H.globalCompositeOperation='destination-in';H.drawImage(ink,0,0);q.save();q.shadowColor='rgba(255,170,30,.95)';q.shadowBlur=7*D;q.drawImage(hot,0,0,w,h);q.restore()}
 if(picBox)frame(q,picBox,ss(1.7,3.4,e));
 q.restore();
 // the two rolls
 for(const s of[0,1]){const yy=s?y0+oh:y0,r=s?R:R*.8;const g=q.createLinearGradient(0,yy-r,0,yy+r);[[0,'#8a5a24'],[.18,'#d9b878'],[.42,'#fbeec8'],[.7,'#d2aa66'],[1,'#7a4a1a']].forEach(a=>g.addColorStop(...a));q.fillStyle=g;q.beginPath();q.moveTo(-3,yy-r);q.lineTo(w+3,yy-r);q.quadraticCurveTo(w+3+r*.6,yy,w+3,yy+r);q.lineTo(-3,yy+r);q.quadraticCurveTo(-3-r*.6,yy,-3,yy-r);q.fill();q.strokeStyle='rgba(90,50,14,.6)';q.lineWidth=.8;q.beginPath();q.ellipse(w+2,yy,r*.36,r*.8,0,0,7);q.stroke()}
 // stars that glint in the finished words
 if(e>OPEN&&!calm||all){const pr=pts&&done?pts[done-1]:null;for(const s of stars){if(!all){if(!pr||s[1]>pr[1]+12||s[1]>pr[1]-16&&s[0]>pr[0]-6)continue}const a=calm?.45:Math.pow(Math.max(0,Math.sin(t*(.7+s[3]*.5)+s[2]*7)),5);if(a>.03)star4(q,s[0],s[1],(1.4+3.2*s[3])*(.5+.5*a),a,.0)}}
 // pen
 if(!written&&(!all||e<total+TAIL)){const a=ss(OPEN-.75,OPEN-.1,e),z=ss(total,total+TAIL,e);if(a>0&&z<1&&!calm){let px=lines[0].x,py=lines[0].y,lift=0,ang=.62;if(pts&&pts.length){const i=Math.min(done,pts.length-1),A=pts[Math.max(0,i-1)],B=pts[i],u=B[4]>A[4]?cl((e-A[4])/(B[4]-A[4])):1;px=A[0]+(B[0]-A[0])*u;py=A[1]+(B[1]-A[1])*u;G.x=G.x==null||e<OPEN+.05?px:G.x+(px-G.x)*.55;G.y=G.y==null||e<OPEN+.05?py:G.y+(py-G.y)*.55;px=G.x;py=G.y;for(const l of lines){const q=e-l.t0-l.dt;if(q>-.0&&q<.12)lift=Math.sin(cl(q/.12)*PI)*9}ang=.62+(px/w-.5)*.16+Math.sin(e*17)*.018}
  const up=(1-a)*120+z*z*230+lift,ax=(1-a)*130+z*60;const rot=ang+(1-a)*1.6+z*2.2;q.save();q.globalAlpha=.34*a*(1-z);q.translate(px+5+up*.35,py+7+up*.3);q.rotate(rot+.16);const k=cl(w/430,.62,1);q.scale(k,k);q.drawImage(penS,-pen.ox-30,-pen.oy-30,pen.w+60,pen.h+60);q.restore();
  q.save();q.globalCompositeOperation='lighter';glow(q,px+ax,py-up,30,.5*a*(1-z));q.restore();q.save();q.globalAlpha=a*(1-z*z);q.translate(px+ax,py-up);q.rotate(rot);q.scale(k,k);q.drawImage(pen,-pen.ox,-pen.oy,pen.w,pen.h);q.restore();
  star4(q,px+ax,py-up,8+3*Math.sin(t*20),.95*a*(1-z),t*2);for(let i=0;i<20;i++){const l=.9,b=((t*1.1+i*.173)%l)/l,s=Math.sin(i*91.7)*.5,c=Math.sin(i*37.3)*.5;star4(q,px+ax+s*46*b,py-up+c*18*b+b*b*34,(1.6+2.6*Math.abs(s+c))*(1-b*.5),a*(1-z)*(1-b),i)}}}
 q.restore()}
return{layout,draw,hit:(px,py)=>box&&px>box.x&&px<box.x+box.w&&py>box.y&&py<box.y+box.h,get total(){return total+.15},
 // how fast the nib moves over the paper right now, 0 while it is lifted
 speed(e){if(e<OPEN||e>total||!pts||!done||done>=pts.length||!lines.some(l=>e>=l.t0&&e<=l.t0+l.dt))return 0;const a=pts[Math.max(0,done-4)],b=pts[done];return b[4]>a[4]?Math.min(900,Math.hypot(b[0]-a[0],b[1]-a[1])/(b[4]-a[4])):0},OPEN,FONT}};
