// Voice: makes a short recording small enough to travel inside a link, and turns it back into sound. Works the same in every browser.
// The sound is cut in frames of 32 ms and turned into frequencies (MDCT). Loud bands are stored roughly as they are, soft ones only as "this much noise".
{
const SR=12000,N=384,PI=Math.PI,ED=[3,7,11,15,19,24,30,37,46,57,70,86,106,130,160,196,240,292,352],NB=ED.length-1,W=Float64Array.from({length:2*N},(_,i)=>Math.sin(PI*(i+.5)/(2*N)));
const COS=new Float64Array(8*N);for(let i=0;i<8*N;i++)COS[i]=Math.cos(PI*i/(4*N));
const mdct=(x,o)=>{const X=new Float64Array(N);for(let k=0;k<ED[NB];k++){let s=0;for(let n=0;n<2*N;n++)s+=x[o+n]*W[n]*COS[(2*n+1+N)*(2*k+1)%(8*N)];X[k]=s*Math.sqrt(2/N)}return X};
const imdct=(X,y,o)=>{for(let n=0;n<2*N;n++){let s=0;for(let k=0;k<ED[NB];k++)if(X[k])s+=X[k]*COS[(2*n+1+N)*(2*k+1)%(8*N)];y[o+n]+=s*W[n]*Math.sqrt(2/N)}};
// adaptive range coder: every yes/no question learns how likely "yes" is
class Enc{constructor(){this.low=0;this.r=0xffffffff;this.c=0;this.n=1;this.o=[]}shift(){if(this.low<0xff000000||this.low>0xffffffff){const k=this.low>0xffffffff?1:0;let t=this.c;do{this.o.push(t+k&255);t=255}while(--this.n);this.c=Math.floor(this.low/16777216)&255}this.n++;this.low=this.low%16777216*256}
 bit(m,i,b){const p=m[i],q=(this.r>>>12)*p;if(!b){this.r=q;m[i]=p+(4096-p>>4)}else{this.low+=q;this.r-=q;m[i]=p-(p>>4)}while(this.r<16777216){this.r=this.r*256>>>0;this.shift()}}
 raw(b){this.r=this.r>>>1;if(b)this.low+=this.r;while(this.r<16777216){this.r=this.r*256>>>0;this.shift()}}
 end(){for(let i=0;i<5;i++)this.shift();let o=this.o.slice(1);while(o.length&&!o[o.length-1])o.pop();return o}}
class Dec{constructor(d,i){this.d=d;this.i=i;this.r=0xffffffff;this.v=0;for(let k=0;k<4;k++)this.v=(this.v*256+this.b())>>>0}b(){return this.d[this.i++]||0}
 bit(m,i){const p=m[i],q=(this.r>>>12)*p;let b;if(this.v<q){this.r=q;m[i]=p+(4096-p>>4);b=0}else{this.v=this.v-q>>>0;this.r-=q;m[i]=p-(p>>4);b=1}while(this.r<16777216){this.r=this.r*256>>>0;this.v=(this.v*256+this.b())>>>0}return b}
 raw(){this.r=this.r>>>1;let b=0;if(this.v>=this.r){this.v=this.v-this.r>>>0;b=1}while(this.r<16777216){this.r=this.r*256>>>0;this.v=(this.v*256+this.b())>>>0}return b}}
const probs=n=>new Uint16Array(n).fill(2048);
/* one walk through the numbers, used for writing (c: Enc, F: frames) and for reading (c: Dec). G: overall roughness 0..63 */
function walk(c,T,G,F){const dec=!F,out=[],pe=probs(NB*3*24),ps=probs(NB*3),pz=probs(16*8),pm=probs(16*24),A=(m,i,b)=>dec?c.bit(m,i):(c.bit(m,i,b),b),R=b=>dec?c.raw():(c.raw(b),b);let E0=new Int32Array(NB).fill(8),Q0=new Int32Array(N+4);
 for(let t=0;t<T;t++){const E=new Int32Array(NB),Q=new Int32Array(N+4),X=dec?new Float64Array(N):F[t].X;let last=0;for(let b=0;b<NB;b++){const pr=Math.max(0,Math.min(31,Math.round(E0[b]*.7+(b?E[b-1]-E0[b-1]*.7+0:E0[b]*.3)*(b?.55:1)+(b?E0[b-1]*.7*.55-0+E0[b]*.3-E0[b-1]*.55*.7:0)))),cx=Math.min(2,Math.abs(last));let d=dec?0:F[t].E[b]-pr;
   if(A(pe,(b*3+cx)*24,d!==0?1:0)){const neg=A(ps,b*3+cx,d<0?1:0);let m=1;const M=Math.abs(d);while(m<23&&A(pe,(b*3+cx)*24+m,M>m?1:0))m++;d=neg?-m:m}else d=0;last=d;E[b]=Math.max(0,Math.min(31,pr+d))}
  for(let b=0;b<NB;b++){if(!E[b])continue;const rms=2**(E[b]/2)*.0004,st=.0004*2**(G/6)*2**(E[b]*.5*.62),q=rms/st;if(q<.42){if(dec)for(let k=ED[b];k<ED[b+1];k++)X[k]=(Math.random()+Math.random()-1)*2.2*rms*.8;continue}const rc=q<.7?0:q<1.1?1:q<2?2:q<4?3:4;
   for(let k=ED[b];k<ED[b+1];k++){const nb=2*Q[k-1]+(Q[k-2]||0)+Q0[k-1]+2*Q0[k]+Q0[k+1],cx=nb===0?0:nb<2?1:nb<3?2:nb<5?3:nb<8?4:nb<13?5:nb<22?6:7;let v=0,s=0;if(!dec){v=Math.abs(X[k])/st;s=X[k]<0?1:0;v=Math.floor(v+(v<1?.36:.42));v=Math.min(v,40)}
    if(A(pz,rc*8+cx,v?1:0)){let m=1;const C=Math.min(15,rc*3+(cx>>2)+(cx>5?1:0));while(m<40&&A(pm,C*24+Math.min(m,23),v>m?1:0))m++;s=R(s);v=m;if(dec)X[k]=(s?-1:1)*(m-.04)*st}else if(dec)X[k]=(Math.random()-.5)*st*.42;Q[k]=Math.min(v,12)}}
  E0=E;Q0=Q;if(dec)out.push(X)}return out}
// from any rate to ours and back, with a soft low-pass
function resample(x,from,to){const k=from/to,n=Math.floor(x.length/k),o=new Float32Array(n),f=Math.min(1,1/k)*.94,H=Math.ceil(12/f);for(let i=0;i<n;i++){const c=i*k,a=Math.ceil(c-H),b=Math.floor(c+H);let s=0,w=0;for(let j=Math.max(0,a);j<=Math.min(x.length-1,b);j++){const u=(j-c)*f,h=(u?Math.sin(PI*u)/(PI*u):1)*(.5+.5*Math.cos(PI*(j-c)/H));s+=x[j]*h;w+=h}o[i]=w?s*f/Math.max(f*w,1e-6):0;if(!w)o[i]=0}return o}
/* cut the silence off both ends and make it nicely loud */
function tidy(x,sr,max=5){const w=Math.round(sr*.02),L=[];let dc=0;for(const v of x)dc+=v;dc/=x.length||1;for(let i=0;i+w<=x.length;i+=w){let e=0;for(let j=i;j<i+w;j++)e+=(x[j]-dc)**2;L.push(Math.sqrt(e/w))}const S=[...L].sort((a,b)=>a-b),top=S[Math.floor(S.length*.97)]||0,fl=S[Math.floor(S.length*.1)]||0,th=Math.max(top*.07,Math.min(fl*2,top*.3));if(top<.0025)return null;let a=L.findIndex(v=>v>th),b=L.length-1;while(b>a&&L[b]<=th)b--;const p=Math.max(0,a*w-Math.round(sr*.06)),q=Math.min(x.length,(b+1)*w+Math.round(sr*.16),p+Math.round(max*sr)),o=new Float32Array(q-p);const g=.17/top;for(let i=0;i<o.length;i++){const v=(x[p+i]-dc)*g;o[i]=Math.tanh(v*1.1)*Math.min(1,i/(sr*.012),(o.length-1-i)/(sr*.05))}return o}
window.Voice={SR,tidy,
 // bytes: [version, frames, roughness, ...coded]
 enc(x,sr,rate=800){const y0=resample(x,sr,SR),T=Math.min(250,Math.ceil(y0.length/N)+1),y=new Float64Array((T+1)*N);y.set(y0.subarray(0,(T-1)*N),N);const F=[];for(let t=0;t<T;t++){const X=mdct(y,t*N),E=[];for(let b=0;b<NB;b++){let e=0;for(let k=ED[b];k<ED[b+1];k++)e+=X[k]*X[k];E.push(Math.max(0,Math.min(31,Math.round(2*Math.log2(Math.sqrt(e/(ED[b+1]-ED[b]))/.0004+1e-9)))))}F.push({X,E})}
  const cap=Math.round(rate*y0.length/SR)+40;let lo=0,hi=63,best=null;while(lo<=hi){const G=lo+hi>>1,c=new Enc();walk(c,T,G,F);const o=c.end();if(o.length<=cap||lo===63){best=[1,T,G,...o];hi=G-1}else lo=G+1}return Uint8Array.from(best||[])},
 dec(d,to=24000){if(!d||d.length<8||d[0]!==1||d[1]<3||d[2]>63)return null;const T=d[1],X=walk(new Dec(d,3),T,d[2]),y=new Float64Array((T+1)*N);X.forEach((q,t)=>imdct(q,y,t*N));const o=resample(Float32Array.from(y.subarray(N,T*N)),SR,to);let m=0;for(const v of o)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<o.length;i++)o[i]*=.85/m;return o}};
}
