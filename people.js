// Look at a family photo and propose a figure for everyone in it. All of this runs in the browser: the photo is not stored, not sent and not part of the card.
// It works in a small page of its own (look.html) that is thrown away afterwards, and not on the graphics chip: next to the 3D scene a phone has little memory to spare.
// The recognition models (faces/) are only fetched the first time someone uses this: face-api finds the faces and their age, MediaPipe marks the hair.
window.People=(()=>{
let F=null,hairs=null,loading=null;const base='faces/';
const marks=async()=>{try{const m=await import('./'+base+'vision.mjs');hairs=await m.ImageSegmenter.createFromOptions({wasmLoaderPath:base+'vision_wasm_internal.js',wasmBinaryPath:base+'vision_wasm_internal.wasm'},{baseOptions:{modelAssetPath:base+'hair.tflite',delegate:'CPU'},runningMode:'IMAGE',outputCategoryMask:true,outputConfidenceMasks:false})}catch(e){hairs=null}}; // without it everyone gets short hair
const load=()=>loading=loading||(async()=>{await new Promise((ok,no)=>{const s=document.createElement('script');s.src=base+'face-api.js';s.onload=ok;s.onerror=()=>no(new Error('load'));document.head.append(s)});F=window.faceapi;
 try{F.tf.setWasmPaths(new URL(base,document.baseURI).href);if(!await F.tf.setBackend('wasm'))throw 0;await F.tf.ready()}catch(e){await F.tf.setBackend('cpu');await F.tf.ready()}
 await Promise.all(['tinyFaceDetector','faceLandmark68TinyNet','ageGenderNet'].map(n=>F.nets[n].loadFromUri(base)))})().catch(e=>{loading=null;throw e});
async function open(file){const u=URL.createObjectURL(file);try{const im=new Image;im.src=u;await im.decode();const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,c.width,c.height);im.src='';return c}finally{URL.revokeObjectURL(u)}}
const lab=(r,g,b)=>{const f=v=>{v/=255;return v>.04045?Math.pow((v+.055)/1.055,2.4):v/12.92},q=v=>v>.008856?Math.cbrt(v):7.787*v+16/116;r=f(r);g=f(g);b=f(b);const x=q((.4124*r+.3576*g+.1805*b)/.95047),y=q(.2126*r+.7152*g+.0722*b),z=q((.0193*r+.1192*g+.9505*b)/1.08883);return[116*y-16,500*(x-y),200*(y-z)]};
const hex=h=>lab(...h.match(/\w\w/g).map(x=>parseInt(x,16))),dist=(a,b,w=1)=>Math.hypot((a[0]-b[0])*w,a[1]-b[1],a[2]-b[2]),chroma=a=>Math.hypot(a[1],a[2]);
const nearest=(L,a,w)=>L.map((e,i)=>[dist(hex(e[1]),a,w),i]).sort((p,q)=>p[0]-q[0])[0][1];
const middle=L=>{if(!L.length)return null;const m=k=>L.map(p=>p[k]).sort((a,b)=>a-b)[L.length>>1];return[m(0),m(1),m(2)]};
// the middle colour of a small patch, or nothing when it lies outside the photo
function patch(D,W,H,x,y,r){r=Math.max(2,r);const px=[],st=Math.max(1,Math.round(r/6));for(let j=-r;j<=r;j+=st)for(let i=-r;i<=r;i+=st){const X=Math.round(x+i),Y=Math.round(y+j);if(X<0||Y<0||X>=W||Y>=H)continue;const o=(Y*W+X)*4;px.push([D[o],D[o+1],D[o+2]])}return px.length<8?null:lab(...middle(px))}
const over=(a,b)=>{const w=Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x),h=Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y);return w>0&&h>0?w*h/Math.min(a.width*a.height,b.width*b.height):0};
const cloth=(SK,a)=>{const c=chroma(a);if(a[0]>68&&c>5&&c<23&&a[1]<9&&a[2]>4)return SK.colors.findIndex(e=>e[0]==='Cream');if(c<6)return SK.colors.findIndex(e=>e[0]===(a[0]>74?'White':a[0]>27?'Grey':'Black'));if(a[0]<30&&a[2]<-5)return 6;if(a[0]<14)return 11;return nearest(SK.colors,a,.6)};
const FACE=(jw,tall)=>tall>.835?4:tall<.7?(jw>.8?5:0):jw>.82?2:jw<.777?3:tall>.755?1:0;
// the colour between the white of the eye and the pupil
const iris=(D,W,H,pts)=>{const L=[];for(const k of[36,42]){const P=[0,1,2,3,4,5].map(i=>pts[k+i]),cx=P.reduce((s,p)=>s+p.x,0)/6,cy=P.reduce((s,p)=>s+p.y,0)/6,r=Math.hypot(P[0].x-P[3].x,P[0].y-P[3].y)*.17;for(let j=-r*.5;j<=r;j++)for(let i=-r;i<=r;i++){const X=Math.round(cx+i),Y=Math.round(cy+j);if(X<0||Y<0||X>=W||Y>=H)continue;const o=(Y*W+X)*4;L.push(lab(D[o],D[o+1],D[o+2]))}}if(L.length<30)return null;L.sort((a,b)=>a[0]-b[0]);return middle(L.slice(L.length*.25|0,L.length*.6|0))};
// which pixels round this head are hair
function hairMask(c,cx,cy,r){if(!hairs)return null;const n=256,q=document.createElement('canvas');q.width=q.height=n;const g=q.getContext('2d');g.fillStyle='#777';g.fillRect(0,0,n,n);g.drawImage(c,cx-r,cy-r,2*r,2*r,0,0,n,n);const o=hairs.segment(q),m=o.categoryMask,a=m.getAsUint8Array().slice(),W=m.width,H=m.height;m.close();const cell=(x,y)=>{const i=Math.floor((x-cx+r)/(2*r)*W),j=Math.floor((y-cy+r)/(2*r)*H);return i>=0&&j>=0&&i<W&&j<H?j*W+i:-1},is=(x,y)=>{const k=cell(x,y);return k>=0&&a[k]===1};
 // the hair that hangs together with the top of this head, so not the neighbour's
 is.own=seeds=>{const s=new Uint8Array(W*H),q=[],P=[];for(const p of seeds){const k=cell(...p);if(k>=0&&a[k]===1&&!s[k]){s[k]=1;q.push(k)}}while(q.length){const k=q.pop(),i=k%W,j=k/W|0;P.push([cx-r+(i+.5)/W*2*r,cy-r+(j+.5)/H*2*r]);for(const[n,ok]of[[k-1,i>0],[k+1,i<W-1],[k-W,j>0],[k+W,j<H-1]])if(ok&&a[n]===1&&!s[n]){s[n]=1;q.push(n)}}return P};return is}
// one figure: size, jacket, second colour, look, trousers, hat, hat colour, skin, hair, cut, ride, ride colour
function figure(SK,c,D,W,H,pts,age,ski){const mid=(...n)=>n.reduce((s,i)=>[s[0]+pts[i].x/n.length,s[1]+pts[i].y/n.length],[0,0]),brow=mid(19,24),chin=mid(8),h=Math.hypot(brow[0]-chin[0],brow[1]-chin[1]),u=[(brow[0]-chin[0])/h,(brow[1]-chin[1])/h],s=[-u[1],u[0]],w=Math.hypot(pts[16].x-pts[0].x,pts[16].y-pts[0].y);
 const pos=(o,up,side)=>[o[0]+u[0]*up*h+s[0]*side*w,o[1]+u[1]*up*h+s[1]*side*w],at=(o,up,side,r)=>patch(D,W,H,...pos(o,up,side),r*h),near=(p,r)=>patch(D,W,H,p[0],p[1],h*r);
 const grid=(o,u0,u1,s0,s1,n=9)=>{const L=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)L.push(pos(o,u0+(u1-u0)*i/(n-1),s0+(s1-s0)*j/(n-1)));return L.filter(p=>p[0]>=0&&p[1]>=0&&p[0]<W&&p[1]<H)};
 const skin=middle([mid(1,31),mid(15,35),mid(2,48),mid(14,54),mid(29)].map(p=>near(p,.06)).filter(Boolean))||[70,12,18],isHair=hairMask(c,(brow[0]+chin[0])/2,(brow[1]+chin[1])/2,h*2.1),part=L=>L.length>8&&isHair?L.filter(p=>isHair(...p)).length/L.length:0;
 const crown=grid(brow,.25,.95,-.42,.42),onTop=isHair?part(crown):1,own=isHair?[...crown,...grid(chin,1.1,-.5,-.75,.75,15)].filter(p=>isHair(...p)).map(p=>near(p,.02)).filter(Boolean):[],hair=middle(own)||at(brow,.62,0,.07)||[25,8,12];
 let hat=ski?0:5,hatc=0;const cap=onTop<.2&&at(brow,.6,0,.09),wall=cap&&[at(brow,.6,-1.1,.09),at(brow,.6,1.1,.09)].filter(Boolean);if(!ski&&cap&&chroma(cap)>26&&dist(cap,skin)>30&&wall.every(p=>dist(p,cap)>18)){hatc=cloth(SK,cap);hat=hatc===0?2:1}
 const bald=onTop<.12&&hat===5&&own.length<12,C=chroma(hair),light=hair[0]/Math.max(35,skin[0]);
 const hairc=bald?(age>50?4:2):(C<10&&light>.6||C<15&&light>.8)&&hair[0]>34?4:hair[0]<13||hair[0]<24&&C<8?3:light>.6&&C>15&&hair[0]>41&&hair[1]<18?0:hair[1]>17&&hair[2]>18&&hair[0]>26?1:hair[0]>32&&C>11?5:hair[0]>25&&C>11?6:2;
 // how far below the chin the hair reaches, however the head is turned
 const downs=isHair?isHair.own(crown).map(p=>[(chin[0]-p[0])*u[0]+(chin[1]-p[1])*u[1],(p[0]-chin[0])*s[0]+(p[1]-chin[1])*s[1]]).filter(q=>Math.abs(q[1])<w*1.5).map(q=>q[0]/h).sort((a,b)=>b-a):[],reach=downs.length>60?downs[Math.floor(downs.length*.03)]:-1,long=!bald&&reach>.02;
 const line0=isHair?middle([-.12,0,.12].map(x=>{let k=.1;while(k<.9&&!isHair(...pos(brow,k,x)))k+=.03;return[k,0,0]}))[0]:0;
 const jaw=near(mid(57,8),.05),lip=near(mid(33,51),.03),sides=[mid(5,48),mid(11,54)].map(p=>near(p,.05)).filter(Boolean).sort((a,b)=>b[0]-a[0]);
 const dark=p=>p?(skin[0]-p[0])/Math.max(20,skin[0]):0,L1=dark(lip),J1=dark(jaw),S1=dark(sides[0]),grown=age>21&&(!long||J1>.4)&&(bald||!jaw||dist(jaw,hair)<46),beard=!grown?0:J1>.18&&L1>.3&&S1>.22?4:J1>.24&&L1>.24&&S1>.12?3:J1>.12&&L1>.12&&S1>.1?1:0;
 // hair: how far it reaches down and out
 const puff=isHair?Math.min(...[-1,1].map(d=>part(grid(brow,.45,-.1,d*.62,d*.82)))):0,cut=bald?8:puff>.6&&reach<.3?7:long?(reach<.1?9:1):line0>.385?12:0;
 // glasses: a line across the bridge of the nose, and rims under the eyes
 const eyes=[mid(36,37,38,39,40,41),mid(42,43,44,45,46,47)],dip=L=>{const v=L.map(p=>near(p,.012)).filter(Boolean).map(p=>p[0]);if(v.length<5)return 0;const e=(v[0]+v[v.length-1])/2;return(e-Math.min(...v.slice(1,-1)))/Math.max(20,skin[0])},line=(a,b,n=11)=>[...Array(n)].map((_,i)=>[a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)]);
 const mb=[(eyes[0][0]+eyes[1][0])/2,(eyes[0][1]+eyes[1][1])/2],bridge=Math.min(...[-.05,0,.05].map(x=>dip(line(pos(mb,.11,x),pos(mb,-.2,x))))),rim=eyes.map(e=>Math.max(...[-.05,0,.05].map(x=>dip(line(pos(e,-.12,x),pos(e,-.42,x)))))),shade=eyes.every(e=>{const a=near(e,.075),b=at(e,-.13,0,.03);return a&&b&&a[0]<skin[0]*.42&&b[0]<skin[0]*.6});
 const glass=shade?3:bridge>.36?2:0,bar=glass===2?near(pos(mb,.02,0),.02):null,frame=bar&&chroma(bar)>24&&bar[0]>30?1:0;
 // eyes: only when the photo is sharp enough to tell
 let eyec=0;if(Math.hypot(pts[36].x-pts[39].x,pts[36].y-pts[39].y)>22&&glass!==3){const q=iris(D,W,H,pts);self.__iris=q;if(q){const w=q[2]-skin[2];if(q[2]<0&&q[0]>22)eyec=1;else if(q[0]>30&&w<-13&&q[2]<5)eyec=3;else if(q[0]>28&&q[1]<1&&q[2]>4)eyec=2;else if(q[0]<14)eyec=5}}
 const span=(a,b)=>Math.hypot(pts[a].x-pts[b].x,pts[a].y-pts[b].y),jw=span(4,12)/w,tall=span(27,8)/w,nw=span(31,35)/w,nl=span(27,33)/span(27,8),gap=span(62,66)/Math.max(1,span(48,54));self.__m={jw,tall,nw,nl,gap,bridge,rim,q:[J1,L1,S1],reach,line0,puff,shade,hair,skin};
 const face=FACE(jw,tall),nose=nw>.192?2:nl>.448?3:nw>.18?1:0,mouth=gap>.1?1:0,mark=age>57?2:0;

 // clothes: what is below the chin, without the hair and the skin
 const wear=(a,b,z)=>{const L=grid(chin,a,b,-z,z).filter(p=>!(isHair&&isHair(...p))).map(p=>near(p,.03)).filter(Boolean),k=L.filter(p=>dist(p,skin,.6)>14||chroma(p)<9);return middle(k.length>12?k:L)};
 const top=wear(-.65,-1.5,.6)||wear(-.45,-.9,.6),
jacket=top?cloth(SK,top):1,leg=wear(-4.4,-5.6,.3),bare=grid(chin,-4.4,-5.4,-.3,.3).map(p=>near(p,.03)).filter(Boolean),bareLeg=bare.length>30&&bare.filter(p=>dist(p,skin,.5)<15&&chroma(p)>9).length/bare.length>.6,mid2=wear(-2.6,-3.4,.35);let legs=leg?cloth(SK,leg):6;
 // a suit: a white shirt between two dark lapels
 const shirt=[at(chin,-.42,-.12,.04),at(chin,-.42,.12,.04),at(chin,-.55,-.1,.04),at(chin,-.55,.1,.04)].filter(Boolean),lap=[at(chin,-1,-.6,.07),at(chin,-1,.6,.07)].filter(Boolean),suit=age>14&&shirt.filter(p=>p[0]>56&&chroma(p)<17&&dist(p,skin)>11).length>1&&lap.length>1&&lap.every(p=>p[0]<60&&chroma(p)<20),tie=suit&&at(chin,-.8,0,.04);
 // glitter: many bright specks on the cloth
 const specks=(()=>{const v=grid(chin,-.75,-1.6,-.5,.5,7).map(q=>{if(isHair&&isHair(...q))return null;const r=Math.max(3,h*.05)|0,L=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=(q[0]+i)|0,Y=(q[1]+j)|0;if(X<0||Y<0||X>=W||Y>=H)continue;const o=(Y*W+X)*4;L.push(.3*D[o]+.59*D[o+1]+.11*D[o+2])}if(L.length<40)return null;L.sort((a,b)=>a-b);return(L[L.length*.97|0]-L[L.length>>1])/Math.max(40,L[L.length>>1])}).filter(x=>x!=null).sort((a,b)=>a-b);return v.length>9?v[v.length>>1]:0})();self.__m.specks=specks;self.__m.top=top;
 let kind=ski?0:suit?3:bareLeg?(mid2&&top&&dist(mid2,top,.6)<16?5:7):1;const jk=suit?cloth(SK,middle(lap)):jacket;if(kind===7)legs=cloth(SK,mid2||top||[40,0,0]);

 const size=age<5?3:age<12?2:age<15?1:0,tone=[76,65,51,36,22].map((l,i)=>[Math.abs(l-skin[0]),i]).sort((a,b)=>a[0]-b[0])[0][1];
 return[size,jk,suit?(tie&&!(tie[0]>62&&chroma(tie)<14)?cloth(SK,tie):11):jk===9||jk===12?0:9,!suit&&top&&top[0]>60&&chroma(top)>8&&specks>.19?4:0,suit&&!leg?jk:legs,hat,ski?jacket:hatc,tone,hairc,cut,0,jacket,beard,glass,frame,eyec,face,nose,0,mark,mouth,kind].map(x=>x.toString(36)).join('')}
async function look(file,SK,max,ski){const[c]=await Promise.all([open(file),load()]),W=c.width,H=c.height,got=[];
 // the whole photo first, then four closer looks for the small faces in a crowd
 for(const[x,y,z]of[[0,0,1],[0,0,.58],[.42,0,.58],[0,.42,.58],[.42,.42,.58]]){let t=c;if(z<1){t=document.createElement('canvas');t.width=W*z|0;t.height=H*z|0;t.getContext('2d').drawImage(c,-x*W,-y*H)}const L=await F.detectAllFaces(t,new F.TinyFaceDetectorOptions({inputSize:z<1?512:416,scoreThreshold:z<1?.5:.42}));if(z<1)t.width=0;await new Promise(r=>setTimeout(r));for(const d of L){const b={x:d.box.x+x*W,y:d.box.y+y*H,width:d.box.width,height:d.box.height};if(z<1&&(b.x<2+x*W&&x||b.y<2+y*H&&y||b.x+b.width>(x+z)*W-2&&!x||b.y+b.height>(y+z)*H-2&&!y))continue;if(b.width>10&&!got.some(g=>over(g.box,b)>.4))got.push({box:b,score:d.score})}}
 const D=c.getContext('2d').getImageData(0,0,W,H).data;got.sort((a,b)=>b.box.width*b.score-a.box.width*a.score);const keep=got.slice(0,max).sort((a,b)=>a.box.x+a.box.width/2-b.box.x-b.box.width/2),out=[],seen=[];
 for(const g of keep){const b=g.box,[f]=await F.extractFaces(c,[new F.Rect(b.x,b.y,b.width,b.height)]),ox=Math.max(0,Math.floor(b.x)),oy=Math.max(0,Math.floor(b.y)),l=await F.nets.faceLandmark68TinyNet.detectLandmarks(f),a=await F.nets.ageGenderNet.predictAgeAndGender(f);seen.push([l.positions.map(p=>({x:p.x+ox,y:p.y+oy})),a.age,g]);f.width=0}
 if(seen.length)await marks();for(const[p,age,g]of seen){out.push(figure(SK,c,D,W,H,p,age,ski));self.__faces?.push({m:{...self.__m,iris:self.__iris},b:g.box,age,c:out[out.length-1],score:g.score})}
 return{list:out,seen:got.length}}
async function find(...a){const f=document.createElement('iframe');f.hidden=true;f.src='look.html';try{await new Promise((ok,no)=>{f.onload=ok;f.onerror=no;document.body.append(f)});if(!f.contentWindow.People)throw new Error('load');const r=await f.contentWindow.People.look(...a);return{list:[...r.list],seen:r.seen}}finally{f.src='about:blank';f.remove()}}
return{find,look}})();
