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
const cloth=(SK,a)=>{const c=chroma(a);if(c<11)return SK.colors.findIndex(e=>e[0]===(a[0]>74?'White':a[0]>27?'Grey':'Black'));if(a[0]<30&&a[2]<-5)return 6;if(a[0]<14)return 11;return nearest(SK.colors.slice(0,9),a,.55)};
// which pixels round this head are hair
function hairMask(c,cx,cy,r){if(!hairs)return null;const n=256,q=document.createElement('canvas');q.width=q.height=n;const g=q.getContext('2d');g.fillStyle='#777';g.fillRect(0,0,n,n);g.drawImage(c,cx-r,cy-r,2*r,2*r,0,0,n,n);const o=hairs.segment(q),m=o.categoryMask,a=m.getAsUint8Array().slice(),W=m.width,H=m.height;m.close();return(x,y)=>{const i=Math.floor((x-cx+r)/(2*r)*W),j=Math.floor((y-cy+r)/(2*r)*H);return i>=0&&j>=0&&i<W&&j<H&&a[j*W+i]===1}}
// one figure: size, jacket, second colour, look, trousers, hat, hat colour, skin, hair, cut, ride, ride colour
function figure(SK,c,D,W,H,pts,age,ski){const mid=(...n)=>n.reduce((s,i)=>[s[0]+pts[i].x/n.length,s[1]+pts[i].y/n.length],[0,0]),brow=mid(19,24),chin=mid(8),h=Math.hypot(brow[0]-chin[0],brow[1]-chin[1]),u=[(brow[0]-chin[0])/h,(brow[1]-chin[1])/h],s=[-u[1],u[0]],w=Math.hypot(pts[16].x-pts[0].x,pts[16].y-pts[0].y);
 const pos=(o,up,side)=>[o[0]+u[0]*up*h+s[0]*side*w,o[1]+u[1]*up*h+s[1]*side*w],at=(o,up,side,r)=>patch(D,W,H,...pos(o,up,side),r*h),near=(p,r)=>patch(D,W,H,p[0],p[1],h*r);
 const grid=(o,u0,u1,s0,s1,n=9)=>{const L=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)L.push(pos(o,u0+(u1-u0)*i/(n-1),s0+(s1-s0)*j/(n-1)));return L.filter(p=>p[0]>=0&&p[1]>=0&&p[0]<W&&p[1]<H)};
 const skin=middle([mid(1,31),mid(15,35),mid(2,48),mid(14,54),mid(29)].map(p=>near(p,.06)).filter(Boolean))||[70,12,18],isHair=hairMask(c,(brow[0]+chin[0])/2,(brow[1]+chin[1])/2,h*2.1),part=L=>L.length>8&&isHair?L.filter(p=>isHair(...p)).length/L.length:0;
 const crown=grid(brow,.25,.95,-.42,.42),onTop=isHair?part(crown):1,own=isHair?[...crown,...grid(chin,1.1,-.5,-.75,.75,15)].filter(p=>isHair(...p)).map(p=>near(p,.02)).filter(Boolean):[],hair=middle(own)||at(brow,.62,0,.07)||[25,8,12];
 let hat=ski?0:5,hatc=0;const cap=onTop<.2&&at(brow,.6,0,.09),wall=cap&&[at(brow,.6,-1.1,.09),at(brow,.6,1.1,.09)].filter(Boolean);if(!ski&&cap&&chroma(cap)>26&&dist(cap,skin)>30&&wall.every(p=>dist(p,cap)>18)){hatc=cloth(SK,cap);hat=hatc===0?2:1}
 const bald=onTop<.12&&hat===5&&own.length<12,C=chroma(hair),light=hair[0]/Math.max(35,skin[0]);
 const hairc=bald?(age>50?4:2):(C<10&&light>.52||C<15&&light>.6)&&hair[0]>34?4:hair[0]<13||hair[0]<24&&C<8?3:light>.56&&C>17&&hair[0]>33&&hair[1]<16?0:hair[1]>17&&hair[2]>18&&hair[0]>26?1:2;
 const by=[-1,1].map(d=>part(grid(chin,.05,-.5,d*.32,d*.85))),long=!bald&&(Math.max(...by)>.24||by[0]+by[1]>.34);
 const jaw=near(mid(57,8),.05),lip=near(mid(33,51),.03),sides=[mid(5,48),mid(11,54)].map(p=>near(p,.05)).filter(Boolean).sort((a,b)=>b[0]-a[0]);
 const dark=p=>p?(skin[0]-p[0])/Math.max(20,skin[0]):0,beard=age>21&&!long&&dark(jaw)>.24&&dark(lip)>.17&&dark(sides[0])>.12&&(bald||dist(jaw,hair)<34);
 // clothes: what is below the chin, without the hair and the skin
 const wear=(a,b,z)=>{const L=grid(chin,a,b,-z,z).filter(p=>!(isHair&&isHair(...p))).map(p=>near(p,.03)).filter(Boolean),k=L.filter(p=>dist(p,skin,.6)>14||chroma(p)<9);return middle(k.length>12?k:L)};
 const top=wear(-.65,-1.5,.6)||wear(-.45,-.9,.6),jacket=top?cloth(SK,top):1,leg=wear(-4.4,-5.6,.3),legs=leg?cloth(SK,leg):6;
 const size=age<5?3:age<13?2:age<17?1:0,tone=[76,65,51,36,22].map((l,i)=>[Math.abs(l-skin[0]),i]).sort((a,b)=>a[0]-b[0])[0][1];
 return[size,jacket,jacket===9?0:9,0,legs,hat,ski?jacket:hatc,tone,hairc,beard?4:long?1:0,0,jacket].map(x=>x.toString(36)).join('')}
async function look(file,SK,max,ski){const[c]=await Promise.all([open(file),load()]),W=c.width,H=c.height,got=[];
 // the whole photo first, then four closer looks for the small faces in a crowd
 for(const[x,y,z]of[[0,0,1],[0,0,.58],[.42,0,.58],[0,.42,.58],[.42,.42,.58]]){let t=c;if(z<1){t=document.createElement('canvas');t.width=W*z|0;t.height=H*z|0;t.getContext('2d').drawImage(c,-x*W,-y*H)}const L=await F.detectAllFaces(t,new F.TinyFaceDetectorOptions({inputSize:z<1?512:416,scoreThreshold:z<1?.5:.42}));if(z<1)t.width=0;await new Promise(r=>setTimeout(r));for(const d of L){const b={x:d.box.x+x*W,y:d.box.y+y*H,width:d.box.width,height:d.box.height};if(z<1&&(b.x<2+x*W&&x||b.y<2+y*H&&y||b.x+b.width>(x+z)*W-2&&!x||b.y+b.height>(y+z)*H-2&&!y))continue;if(b.width>10&&!got.some(g=>over(g.box,b)>.4))got.push({box:b,score:d.score})}}
 const D=c.getContext('2d').getImageData(0,0,W,H).data;got.sort((a,b)=>b.box.width*b.score-a.box.width*a.score);const keep=got.slice(0,max).sort((a,b)=>a.box.x+a.box.width/2-b.box.x-b.box.width/2),out=[],seen=[];
 for(const g of keep){const b=g.box,[f]=await F.extractFaces(c,[new F.Rect(b.x,b.y,b.width,b.height)]),ox=Math.max(0,Math.floor(b.x)),oy=Math.max(0,Math.floor(b.y)),l=await F.nets.faceLandmark68TinyNet.detectLandmarks(f),a=await F.nets.ageGenderNet.predictAgeAndGender(f);seen.push([l.positions.map(p=>({x:p.x+ox,y:p.y+oy})),a.age,g]);f.width=0}
 if(seen.length)await marks();for(const[p,age,g]of seen){out.push(figure(SK,c,D,W,H,p,age,ski));self.__faces?.push({b:g.box,age,c:out[out.length-1],score:g.score})}
 return{list:out,seen:got.length}}
async function find(...a){const f=document.createElement('iframe');f.hidden=true;f.src='look.html';try{await new Promise((ok,no)=>{f.onload=ok;f.onerror=no;document.body.append(f)});if(!f.contentWindow.People)throw new Error('load');const r=await f.contentWindow.People.look(...a);return{list:[...r.list],seen:r.seen}}finally{f.src='about:blank';f.remove()}}
return{find,look}})();
