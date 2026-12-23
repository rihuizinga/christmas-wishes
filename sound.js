// Sfx(): the sounds of the journey. Everything is made here in code, except the group that says Merry Christmas (merry.mp3, computer voices). step() is called for every frame and follows what is on screen.
{
const SR=24000,PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let seed=7;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+(b-a)*rnd();
const buf=s=>new Float32Array(Math.round(s*SR));
/* one voice: a buzzing throat through three mouth resonances. f: pitch at time t. V: [F1,F2,F3] at time t. A: loudness at time t */
function voice(o,t0,dur,f,V,A,k,breath=.12){const n=Math.min(o.length,Math.round((t0+dur)*SR)),i0=Math.max(0,Math.round(t0*SR));let ph=rnd(),lp=0,lp2=0,hum=0,y=[0,0,0],z=[0,0,0],c=[0,0,0],r=[0,0,0],g=[0,0,0],a=0,fr=100;
 for(let i=i0;i<n;i++){const t=(i-i0)/SR;if(!((i-i0)&31)){a=A(t);fr=f(t)*(1+.012*Math.sin(t*33+t0*9)+.008*(rnd()-.5));const F=V(t);for(let j=0;j<3;j++){const w=2*PI*Math.min(F[j]*k,SR*.45)/SR;r[j]=Math.exp(-PI*[90,120,190][j]/SR);c[j]=2*r[j]*Math.cos(w);g[j]=(1-r[j])*[1,.95,.65][j]*2.2}}
  ph+=fr/SR;if(ph>=1)ph-=1;let s=ph<.6?Math.sin(PI*ph/.6)**2:-(ph-.6)*.9;hum=s-lp;lp=s;s=hum*7+(rnd()*2-1)*breath;let q=0;for(let j=0;j<3;j++){const v=s*g[j]+c[j]*y[j]-r[j]*r[j]*z[j];z[j]=y[j];y[j]=v;q+=v}o[i]+=q*a}}
const VOW=[[730,1200,2550],[560,1800,2500],[310,2150,2900],[470,950,2450],[340,900,2300],[620,1500,2500]];
const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
const WHO=()=>{const q=rnd();return q<.4?{f:rr(105,140),k:1}:q<.82?{f:rr(185,235),k:1.16}:{f:rr(270,320),k:1.3}};
/* people talking together: short phrases in no language, breaks in between, now and then a laugh */
function talk(sec,n){const o=buf(sec);for(let p=0;p<n;p++){const w=WHO(),far=rr(.35,1);let t=rr(0,1.6);while(t<sec-.4){if(rnd()<.13){const m=4+rnd()*3|0,h=w.f*1.45;for(let i=0;i<m&&t<sec-.3;i++){voice(o,t,.13,x=>h*(1.1-i*.05)*(1-x*1.2),()=>VOW[i%2?0:1],x=>far*.8*Math.sin(cl(x/.13)*PI)*(1-i*.09),w.k,.5);t+=.19}t+=rr(.5,1.6);continue}
  const m=3+rnd()*7|0,f0=w.f*rr(.94,1.12);for(let i=0;i<m&&t<sec-.35;i++){const d=rr(.1,.24),a=VOW[rnd()*6|0],b=VOW[rnd()*6|0],st=rr(.55,1)*far,p0=f0*(1.14-.28*i/m)*rr(.94,1.08),up=i===m-1&&rnd()<.35?.35:-.1;voice(o,t,d+.03,x=>p0*(1+up*x/d),x=>mix(a,b,cl(x/d)),x=>st*Math.sin(cl(x/(d+.03))*PI)**.7,w.k,.1);if(rnd()<.4){const j=Math.round((t-.035)*SR);let l=0;for(let i=0;i<.05*SR&&i+j<o.length;i++){const s=rnd()*2-1,h=s-l;l=s;if(i+j>=0)o[i+j]+=h*.035*far*Math.sin(i/(.05*SR)*PI)}}t+=d+rr(.005,.05)}t+=rr(.35,1.9)}}return norm(o,.5)}
/* a cheer: everyone calls out at slightly different moments */
function cheer(sec,n,claps,high=0){const o=buf(sec);for(let p=0;p<n;p++){const w=WHO();if(high&&w.k===1)w.f*=1.3;const t0=rr(0,high?.16:.4),d=rr(.55,1)*(sec-t0)*.82,f=w.f*rr(1.6,2.1),kind=rnd(),a=kind<.6?VOW[4]:VOW[1],b=kind<.6?VOW[3]:VOW[0],v=rr(.4,1);voice(o,t0,d,x=>{const u=x/d;return f*(.72+.42*ss(0,.28,u)-.34*ss(.5,1,u))*(1+.018*Math.sin(x*35))},x=>mix(a,b,ss(.1,.5,x/d)),x=>v*ss(0,.09,x)*(1-ss(.5,1,x/d)),w.k,.35)}
 const V=norm(o,.55);if(claps){const c=buf(sec);for(let p=0;p<claps;p++){let t=rr(.25,.8);const per=rr(.19,.27),v=rr(.3,1),fq=rr(900,1900);while(t<sec-.1){const e=1-ss(sec*.55,sec-.1,t);let y=0,z=0;const r=.93,co=2*r*Math.cos(2*PI*fq/SR),j=Math.round(t*SR);for(let i=0;i<.03*SR&&i+j<c.length;i++){const s=(rnd()*2-1)*Math.exp(-i/(.0045*SR)),q=s+co*y-r*r*z;z=y;y=q;c[i+j]+=q*v*e*.2}t+=per*rr(.88,1.12)}}norm(c,.4);for(let i=0;i<V.length;i++)V[i]+=c[i]}return V}
function norm(o,p){let m=0;for(const x of o)m=Math.max(m,Math.abs(x));if(m)for(let i=0;i<o.length;i++)o[i]*=p/m;return o}
// blend the end into the start so that it can go round
function loop(o,f=.6){const n=Math.round(f*SR),r=o.slice(0,o.length-n);for(let i=0;i<n;i++){const u=i/n;r[i]=r[i]*Math.sqrt(u)+o[o.length-n+i]*Math.sqrt(1-u)}return r}
const band=(o,lo,hi)=>{let a=0,b=0;const p=1-Math.exp(-2*PI*hi/SR),q=1-Math.exp(-2*PI*lo/SR);for(let i=0;i<o.length;i++){a+=p*(o[i]-a);b+=q*(a-b);o[i]=a-b}return o};
const thud=(o,t,f,d,v)=>{const j=Math.round(t*SR);let ph=0;for(let i=0;i+j<o.length&&i<d*5*SR;i++){const x=i/SR;ph+=f*(1+1.2*Math.exp(-x*40))/SR;o[i+j]+=v*Math.sin(2*PI*ph)*Math.exp(-x/d)*Math.min(1,i/40)}};
const tick=(o,t,fs,d,v)=>{const j=Math.round(t*SR);for(let i=0;i+j<o.length&&i<d*6*SR;i++){const x=i/SR;let s=0;fs.forEach((f,k)=>s+=Math.sin(2*PI*f*x+k)*Math.exp(-x/d*(1+k*.5)));o[i+j]+=v*s/fs.length*Math.min(1,i/12)}};
/* paper: a soft rush with many tiny crackles, denser in the middle */
function paper(sec,dens,lo,hi,env){const o=buf(sec),n=o.length;let s1=0,g=0;for(let i=0;i<n;i++){const u=i/n,e=env(u);g+=(rnd()-.5-g*.004)*.05;o[i]=(rnd()*2-1)*e*(.35+.25*Math.abs(g));if(rnd()<dens*e/SR){const a=rr(.4,2.4)*e,m=rr(10,70)|0;for(let k=0;k<m&&i+k<n;k++)o[i+k]+=(rnd()*2-1)*a*(1-k/m)}}return norm(band(o,lo,hi),.6)}
const MAKE={
 noise(){const o=buf(4.6);for(let i=0;i<o.length;i++)o[i]=(rnd()*2-1)*.6;return loop(o)},
 // packed snow: grains, not a smooth hiss
 snow(){const o=buf(3.6);let g=0;for(let i=0;i<o.length;i++){if(!(i%40))g=.35+.65*rnd()**2;o[i]=(rnd()*2-1)*g;if(rnd()<.004)o[i]*=2.6}return norm(loop(o),.8)},
 // the lift: motor hum, the cable singing, wheels ticking
 cable(){const o=buf(5.6);let p=0;for(let i=0;i<o.length;i++){const t=i/SR,w=1+.004*Math.sin(t*5.1);p+=w/SR;o[i]=.12*Math.sin(2*PI*58*p)+.17*Math.sin(2*PI*116*p+1)+.15*Math.sin(2*PI*232*p)+.12*Math.sin(2*PI*348*p+Math.sin(t*9))+.07*Math.sin(2*PI*464*p)+.05*Math.sin(2*PI*742*p+2*Math.sin(t*3))*(1+.6*Math.sin(t*13))}const n=buf(5.6);for(let i=0;i<n.length;i++)n[i]=(rnd()*2-1)*(.5+.5*Math.sin(i/SR*2*PI*3.6)**8);band(n,300,1500);for(let i=0;i<o.length;i++)o[i]+=n[i]*.6;for(let t=.1;t<5.5;t+=.278){tick(o,t,[410,1130],.012,.12)}return norm(loop(o),.6)},
 pylon(){const o=buf(1.5);for(let i=0;i<7;i++){const t=.05+i*.095+rnd()*.012;thud(o,t,95,.04,.5);tick(o,t,[620,1410,2230],.03,.4)}tick(o,.8,[310,745],.16,.14);return norm(o,.7)},
 creak(){const o=buf(.9);let p=0;for(let i=0;i<o.length;i++){const u=i/o.length,f=190+120*Math.sin(u*PI)+30*Math.sin(u*31);p+=f/SR;o[i]=((p%1)*2-1)*Math.sin(u*PI)**2*(.4+.6*(Math.sin(i/SR*2*PI*27)>0))}return norm(band(o,500,1900),.35)},
 bar(){const o=buf(.8);thud(o,.02,120,.05,.7);tick(o,.02,[880,1730,2950],.05,.5);tick(o,.17,[1040,2210],.05,.3);return norm(o,.6)},
 land(){const o=buf(1.1);thud(o,.01,72,.09,1);thud(o,.09,64,.08,.6);const n=buf(1.1);for(let i=0;i<n.length;i++){const t=i/SR;n[i]=(rnd()*2-1)*Math.min(1,t*60)*Math.exp(-t*4.6)}band(n,500,5200);for(let i=0;i<o.length;i++)o[i]+=n[i]*.9;return norm(o,.8)},
 spray(){const o=buf(1.9);for(let i=0;i<o.length;i++){const t=i/SR;o[i]=(rnd()*2-1)*ss(0,.35,t)*(1-ss(.6,1.85,t))*(.7+.3*rnd())}return norm(band(o,900,7000),.7)},
 page(){const o=paper(.8,420,700,6500,u=>.22+.78*Math.sin(cl(u*1.05)*PI)**1.6*(u<.86?1:.4)),j=.62*SR|0;for(let i=0;i<.09*SR;i++)o[i+j]+=(rnd()*2-1)*.55*Math.exp(-i/(.014*SR));thud(o,.62,150,.025,.28);return norm(o,.6)},
 cover(){const o=paper(1.15,120,250,2600,u=>Math.sin(u*PI)**2*.5);let p=0;for(let i=.15*SR|0;i<.7*SR;i++){const u=(i/SR-.15)/.55;p+=(130+60*u)/SR;o[i]+=((p%1)*2-1)*.08*Math.sin(u*PI)*(Math.sin(i/SR*2*PI*41)>0)}thud(o,.88,105,.06,.6);return norm(o,.6)},
 unroll(){return paper(1.7,520,500,5200,u=>ss(0,.12,u)*(1-ss(.7,1,u))*(.6+.4*Math.sin(u*40)))},
 flutter(){return paper(1.2,160,600,5000,u=>Math.abs(Math.sin(u*PI*6))**1.5*(1-u*.6))},
 scratch(){const o=buf(2.4);let a=0;for(let i=0;i<o.length;i++){if(!(i%90))a=.25+.75*rnd();o[i]=(rnd()*2-1)*a}return norm(loop(band(o,2200,7500),.3),.6)},
 talk:()=>loop(talk(13,10),1.2),few:()=>loop(talk(7,4),.8),
 cheer:()=>cheer(3.6,24,16),woo:()=>cheer(1.9,6,0,1)};
const made={},NAMES=Object.keys(MAKE);const get=k=>made[k]||(seed=k.length*131+k.charCodeAt(0),made[k]=MAKE[k]());
// made ahead one by one, so that nothing hitches during the ride
let ahead=0;const warm=()=>{if(ahead>=NAMES.length)return;get(NAMES[ahead++]);setTimeout(warm,30)};
window.Sfx=(ac,out)=>{
 const bus=ac.createGain(),room=ac.createConvolver(),wet=ac.createGain(),B={};bus.connect(out);{const q=ac.sampleRate,b=ac.createBuffer(2,Math.round(q*1.3),q);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){l+=.45*24000/q*((Math.random()*2-1)-l);d[i]=l*Math.exp(-i/q*4.6)}}room.buffer=b;wet.gain.value=.5;wet.connect(room).connect(bus)}
 const b=k=>B[k]||(()=>{const d=get(k),q=ac.createBuffer(1,d.length,SR);q.getChannelData(0).set(d);return B[k]=q})();
 const pan=x=>{if(!ac.createStereoPanner)return ac.createGain();const p=ac.createStereoPanner();p.pan.value=x;return p};
 const words=()=>fetch('merry.mp3').then(q=>q.ok?q.arrayBuffer():Promise.reject()).then(d=>new Promise((a,z)=>{const p=ac.decodeAudioData(d,a,z);p&&p.catch&&p.catch(z)})).then(q=>{B.merry=q},()=>{});words();
 const hit=(k,v=1,{at=0,rate=1,x=0,far=0}={})=>{const s=ac.createBufferSource(),g=ac.createGain(),p=pan(x);s.buffer=b(k);s.playbackRate.value=rate;g.gain.value=v;s.connect(g).connect(p).connect(bus);if(far){const w=ac.createGain();w.gain.value=far;p.connect(w).connect(wet)}s.start(ac.currentTime+at)};
 // sounds that go on, each with a filter and a volume that glide
 const run={},hum=(k,buffer,type,f,q,x=0,far=0)=>{const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain(),p=pan(x);s.buffer=b(buffer);s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl).connect(g).connect(p).connect(bus);if(far){const w=ac.createGain();w.gain.value=far;p.connect(w).connect(wet)}s.start(0,Math.random()*2);run[k]={g:g.gain,f:fl.frequency,s:s.playbackRate,p:p.pan,v:0}};
 hum('wind','noise','bandpass',420,.7);hum('air','noise','highpass',1800,.3);hum('ski','snow','bandpass',2600,.5);hum('ski2','snow','bandpass',1700,.6);hum('lift','cable','lowpass',2400,.3);hum('crowd','talk','lowpass',2600,.2,.15,.5);hum('mates','few','lowpass',3600,.2,-.1,.12);hum('pen','scratch','bandpass',4200,.6);
 const set=(k,v,f,T=.09)=>{const r=run[k],n=ac.currentTime;if(Math.abs(v-r.v)>.0004||v===0&&r.v){r.v=v;r.g.setTargetAtTime(v,n,T)}if(f)r.f.setTargetAtTime(f,n,T)};
 const merry=(s,v)=>{s.all();if(B.merry)hit('merry',v,{far:.3})};
 const quiet=()=>{for(const k in run)set(k,0)};
 let p=null,air=0,was={};const P={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;return this}};
 /* s: {J,N,tx,ski,vil,V (a vector),bk,page,turning,drop,letE,ink,open} */
 function step(s){const J=s.J,o=p;p=J;if(o===null||J<o){was={turning:s.turning,page:s.page,letE:s.letE};air=0}const at=t=>o!==null&&o<t&&J>=t&&J-o<.4,N=s.N,t=ac.currentTime,sway=.75+.25*Math.sin(t*.7)*Math.sin(t*.31+1),end=ss(N-1,N+3,J);
  let wind=.05*sway,wf=380+150*Math.sin(t*.5),ski=0,sf=2400,ski2=0,rush=0,lift=0,crowd=0,mates=0;
  if(J<s.tx)wind*=ss(0,2,J)*.5;
  else if(s.ski){
   lift=.2*ss(s.tx-.2,6.3,J)*(1-ss(9.9,10.9,J));mates=.2*ss(6.3,7.4,J)*(1-ss(10.2,11.4,J));
   if(at(6.44))hit('pylon',.34,{x:.2,far:.3});if(at(7.6))hit('creak',.12,{x:-.3});if(at(8.9))hit('creak',.1,{x:.25,rate:.88});if(at(9.95))hit('bar',.3,{far:.2});if(at(11.75))hit('woo',.2,{far:.35});
   if(J>11.5&&J<N-1){const h=.06,a=s.vil.focus(J-h,s.V),x0=a.x,z0=a.z,b1=s.vil.focus(J,s.V),x1=b1.x,z1=b1.z,up=b1.y-s.vil.gy(x1,z1),c=s.vil.focus(J+h,s.V),v=Math.hypot(x1-x0,z1-z0)/h,turn=Math.abs((c.x-x1)-(x1-x0))/h/h,k=cl(v/17);const fly=up>.55?1:0;
    if(fly&&!air)hit('woo',.26,{rate:1.08,far:.4});if(!fly&&air)hit('land',.5,{far:.15});air=fly;
    const e=cl(turn/16);ski=(1-fly)*k*(.2+.28*e);sf=1700+1500*k+900*e;ski2=(1-fly)*k*.13*(1+Math.sin(J*5.3)*.5);rush=k*(.045+.075*fly);wind+=.05*k;wf=420+500*k}
   if(at(22.9))hit('spray',.42,{x:-.1});if(at(23.5))hit('spray',.17,{x:.25,rate:1.15});if(at(23.9))hit('cheer',.36,{far:.5});
   crowd=.3*ss(20.5,24.5,J)}
  else{crowd=.14*ss(9,14,J)*(1-.35*ss(18,22,J));if(at(N+.5))hit('cheer',.22,{far:.6});wind*=1.15}
  if(at(N-.55))merry(s,.75);if(J<N)was.said=0;else if(s.done&&!was.said){was.said=1;merry(s,.7);hit('cheer',.2,{at:.9,far:.6})}
  // the guests keep chatting softly behind the album and the letter
  crowd*=1-.62*end;wind*=1-.45*end;
  set('wind',wind,wf,.3);set('air',rush,0,.12);set('ski',ski,sf,.05);set('ski2',ski2,0,.05);set('lift',lift,0,.2);set('crowd',crowd,0,.4);set('mates',mates,0,.3);
  if(s.open&&s.bk&&s.drop<0){if(s.turning&&(!was.turning||s.page!==was.page))hit(was.page===undefined||!was.opened?'cover':'page',was.opened?.6:.62,{x:.12,rate:.94+Math.random()*.14});if(s.turning)was.opened=1}
  if(!s.bk)was.opened=0;was.turning=s.turning;was.page=s.page;
  if(s.drop>=0&&!was.drop)hit('flutter',.42);was.drop=s.drop>=0;
  if(s.letE>.1&&s.letE<1&&!(was.letE>.1))hit('unroll',.45);was.letE=s.letE;
  set('pen',s.ink>0?.03+.12*cl(s.ink/420):0,3300+1500*cl(s.ink/500),.018)}
 return{step,hit,quiet,run,cheer(){hit('cheer',.26,{far:.5,rate:.97+Math.random()*.08})}}};
window.Sfx.warm=warm;window.Sfx.get=get;window.Sfx.NAMES=NAMES;window.Sfx.SR=SR;
}
