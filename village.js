// The village inside the globe, Santa, and the path the camera flies. index.html owns the page, the way in and the film finish.
// Units: a house is about 4 high. The village floor is a disc of radius 25 round the origin; the camera arrives from +z.
window.Village=k=>{
const {T,mat,snowMat,WOOD,P,U,col,hdr,rnd,reseed,fir,firData,nGeo,needles,sprite,starGeo,goldStar,cane,gift,NOISE,mesh,grp,brass}=k;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const TREE=[-.5,1],SANTA=[0,-17];

/* ---- the journey: seconds, camera position, what it looks at ---- */
const T1=5.4,END=25;
const KEYS0=[[T1,0,14,25,0,3,2],[7,-9,10,14,0,4,1],[8.7,-12.5,9,1,0,4.5,2],[10.2,-5,9.8,-9.5,1,4,4],[11.7,8,8.6,-4.5,1,3,8],[13,12.2,8,9.5,2,2,13],[14.5,6.6,5.8,21.6,.2,2,11],[15.9,.8,2.2,18.4,0,2.2,9],[17.5,-.6,1.7,11.8,.2,2.6,3],[19.1,2.4,1.9,6.6,-.5,3.6,1],[20.7,5.3,3.3,1,-.5,4.8,.2],[22.5,3.4,3.2,-3.4,-.2,3.2,-12],[END,0,3,-4.5,0,2.9,-17]],KEYS=KEYS0.map(k=>[...k]);
// The guiding star flies its own route: ahead of the camera, round the tree, then into Santa's hand.
const STAR=[[T1-2.6,2.5,17,33],[T1,-1,12.5,19],[6.6,-8,9.5,7],[8.2,-9,7.5,-3],[9.8,1,8.5,-7],[11.2,7,6.4,1],[12.5,8,4.6,12],[13.9,2.6,3,15],[15.2,.2,2.5,12],[16.8,.6,2.5,6.2]];
for(let i=0;i<=16;i++){const q=i/16,a=1.1-q*PI*4,r=3.9*(1-q*.82);STAR.push([17.4+q*3.3,TREE[0]+Math.sin(a)*r,1.4+q*8.6,TREE[1]+Math.cos(a)*r])}
STAR.push([21.6,1.4,7.4,-4],[22.6,2.6,4.6,-10.5],[23.6,1.9,3.9,-15],[24.4,1.36,3.62,-15.95],[END+2,1.36,3.62,-15.95]);
function spline(keys,n,o,t,v0){let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],h=b[0]-a[0],u=cl((t-a[0])/h),tan=(j,c)=>{if(j===0)return v0?v0[c]:(keys[1][n+c]-keys[0][n+c])/(keys[1][0]-keys[0][0]);if(j===keys.length-1)return 0;return(keys[j+1][n+c]-keys[j-1][n+c])/(keys[j+1][0]-keys[j-1][0])};
 const u2=u*u,u3=u2*u,A=2*u3-3*u2+1,B=u3-2*u2+u,C=-2*u3+3*u2,D=u3-u2,f=c=>A*a[n+c]+B*h*tan(i,c)+C*b[n+c]+D*h*tan(i+1,c);return o.set(f(0),f(1),f(2))}

/* ---- ground ---- */
const gy=(x,z)=>{const r=Math.hypot(x,z);let y=1.1*ss(-7,-15,z)+.45*ss(5,14,Math.abs(x))*(Math.sin(x*.5+z*.3)*.5+.6)*ss(25,20,r)+Math.sin(x*1.7)*Math.cos(z*1.3)*.04;
 y=y*ss(25.4,22,r)-.7*ss(21.5,25,r);if(r>25)y+=ss(26,60,r)*(3+Math.sin(x*.09+1)*3+Math.cos(z*.11+x*.05)*3)+ss(60,120,r)*8;return y};
let GY=gy;const glow=[],shade=[]; // warm pools under lamps and windows; soft dark under houses
function polar(r0,r1,n,m){const p=[],c=[],ix=[],w=col('#ff9a3a');for(let j=0;j<=m;j++){const r=r0+(r1-r0)*Math.pow(j/m,r0?1.8:1);for(let i=0;i<=n;i++){const a=i/n*PI*2,x=Math.sin(a)*r,z=Math.cos(a)*r;p.push(x,gy(x,z),z);let g=0,s=1;if(r<26)for(const l of glow){const d=((x-l[0])**2+(z-l[1])**2)/(l[2]*l[2]);if(d<9)g+=Math.exp(-d*1.6)*l[3]}
  if(r<26)for(const h of shade){const dx=x-h[0],dz=z-h[1],q=Math.cos(h[2]),e=Math.sin(h[2]),lx=Math.abs(dx*q-dz*e),lz=Math.abs(dx*e+dz*q);const d=Math.hypot(Math.max(0,lx-h[3]),Math.max(0,lz-h[4]));s*=1-.55*Math.exp(-d*2.4)}
  c.push(w.r*g,w.g*g,w.b*g*s);c[c.length-2]*=1;c.push(s)}}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const c3=[],s1=[];for(let i=0;i<c.length;i+=4){c3.push(c[i],c[i+1],c[i+2]);s1.push(c[i+3])}g.setAttribute('color',new T.Float32BufferAttribute(c3,3));g.setIndex(ix);g.computeVertexNormals();
 g.userData.s=s1;for(let i=0;i<s1.length;i++){c3[i*3]*=s1[i];c3[i*3+1]*=s1[i];c3[i*3+2]*=s1[i]}return g}

/* ---- builder: many small parts baked into one mesh per material ---- */
const nz=(x,y,z)=>Math.sin(x*12.9+y*7.3)*Math.cos(z*11.1+x*5.7)*.5+Math.sin(y*19.1+z*17.3+x*3.1)*.5;
function rbox(w,h,d,r,n=4,lump=0){const g=new T.BoxGeometry(w,h,d,n*2,n,n*2),p=g.attributes.position,v=V(),q=V();r=Math.min(r,w/2,h/2,d/2);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);q.set(cl(v.x,-w/2+r,w/2-r),cl(v.y,-h/2+r,h/2-r),cl(v.z,-d/2+r,d/2-r));v.sub(q);if(v.lengthSq()>1e-9)v.setLength(r*(1+lump*nz(q.x*.5+v.x*2,q.y,q.z*.5)));v.add(q);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();
 return smooth(g)}
// average normals of vertices that share a position, so rounded shapes shade as one surface
function smooth(g){const p=g.attributes.position,n=g.attributes.normal,m=new Map();for(let i=0;i<p.count;i++){const key=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*2e3)).join();const e=m.get(key)||V();m.set(key,e.add(V().fromBufferAttribute(n,i)))}for(let i=0;i<p.count;i++){const e=m.get([p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*2e3)).join()).clone().normalize();n.setXYZ(i,e.x,e.y,e.z)}return g}
function taper(pts,rad,n=14,m=10,flat=1){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),g=new T.TubeGeometry(c,n,1,m),p=g.attributes.position,v=V(),q=V();for(let i=0;i<=n;i++){const u=i/n;c.getPointAt(u,q);const r=(typeof rad==='function'?rad(u):typeof rad==='number'?rad:rad[0]+(rad[1]-rad[0])*u)||.004;for(let j=0;j<=m;j++){const a=i*(m+1)+j;v.fromBufferAttribute(p,a).sub(q).multiplyScalar(r);v.z*=flat;v.add(q);p.setXYZ(a,v.x,v.y,v.z)}}g.computeVertexNormals();return smooth(g)}
const fluff=(g,a,f=1)=>{smooth(g);const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=a*nz(x*f*2,y*f*2,z*f*2);p.setXYZ(i,x+n.getX(i)*d,y+n.getY(i)*d,z+n.getZ(i)*d)}g.computeVertexNormals();return smooth(g)};
const sph=(r,a=20,b=14)=>new T.SphereGeometry(r,a,b),box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n),tor=(r,q,a=10,b=28)=>new T.TorusGeometry(r,q,a,b),lat=(a,n=36)=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),n);
const BK={bk:1};let M8={};
const winMat=()=>new T.ShaderMaterial({uniforms:{uT:U.uT,fogc:U.uF},vertexShader:'attribute vec3 op;attribute vec3 color;varying vec3 o,c;varying float d;void main(){o=op;c=color;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z/length(modelViewMatrix[0].xyz);gl_Position=projectionMatrix*m;}',
 fragmentShader:`varying vec3 o,c;varying float d;uniform float uT;void main(){vec2 u=o.xy;float r=length((u-vec2(0.,-.18))*vec2(1.,.9));vec3 k=mix(vec3(1.5,.86,.3),vec3(.85,.3,.06),smoothstep(.05,.62,r))*(.93+.07*sin(uT*3.+c.x*50.));
  float cu=smoothstep(.2,.5,abs(u.x)+u.y*.28);k=mix(k,vec3(.75,.16,.05),cu*.55);k+=vec3(1.4,1.,.4)*smoothstep(.07,.0,length((u-vec2(.0,-.3))*vec2(1.6,.8)));
  float b=min(abs(u.x),min(abs(u.y-.08),1.));k*=mix(.06,1.,smoothstep(.018,.034,b));gl_FragColor=vec4(k*(.75+c.g),1.);}`});
const mats=()=>({
 paint:mat('#ffffff',{roughness:.7,vertexColors:true},{bk:1,c:`{float l=fract(vOP.y*4.6);diffuseColor.rgb*=(.55+.45*smoothstep(0.,.14,l))*(.8+.35*fbm(vec3(vOP.x*2.,vOP.y*16.,vOP.z*2.)));}`,h:`smoothstep(0.,.2,fract(vOP.y*4.6))*.02`}),
 wood:mat('#ffffff',{roughness:.7,vertexColors:true},{bk:1,...WOOD}),
 stone:mat('#ffffff',{roughness:.85,vertexColors:true},{bk:1,top:.8,c:`{vec2 q=vec2((vOP.x+vOP.z)*3.2,vOP.y*4.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q);float e=smoothstep(0.,.12,f.x)*smoothstep(0.,.14,f.y);diffuseColor.rgb*=(.45+.55*e)*(.7+.6*h3(vec3(floor(q),2.)));}`}),
 snow:mat(P().snow,{roughness:.85,envMapIntensity:.3},{bk:1,snow:1}),
 gloss:mat('#ffffff',{roughness:.22,vertexColors:true,envMapIntensity:1.2},BK),
 skin:mat('#ffffff',{roughness:.62,vertexColors:true,envMapIntensity:.35},BK),
 glit:mat('#ffffff',{roughness:.5,vertexColors:true,envMapIntensity:.7},{bk:1,c:'diffuseColor.rgb*=.78+.3*vn(vOP*60.);',e:'{vec3 gq=floor(vOP*vec3(95.,80.,95.));float gh=h3(gq);float gs=pow(fract(gh*17.+dot(normalize(vViewPosition),vec3(5.,7.,0.))),9.)*step(.45,gh)*smoothstep(.5,.2,length(fract(vOP*vec3(95.,80.,95.))-.5));totalEmissiveRadiance+=(vColor*.5+vec3(.55,.47,.3))*gs*1.5;}'}),
 cloth:mat('#ffffff',{roughness:.88,vertexColors:true,envMapIntensity:.35},{bk:1,h:'(vn(vOP*46.)+vn(vOP*90.)*.5)*.006',c:'diffuseColor.rgb*=.86+.28*vn(vOP*40.);'}),
 fur:mat('#ffffff',{roughness:.95,vertexColors:true,envMapIntensity:.4},{bk:1,h:'fbm(vOP*vec3(26.,9.,26.))*.05+vn(vOP*70.)*.008',c:'diffuseColor.rgb*=.78+.4*fbm(vOP*vec3(26.,8.,26.));'}),
 coat:mat('#ffffff',{roughness:.8,vertexColors:true,envMapIntensity:.4},{bk:1,h:'vn(vOP*vec3(60.,22.,60.))*.008',c:'diffuseColor.rgb*=.72+.5*fbm(vOP*vec3(18.,6.,18.));'}),
 gold:mat('#ffffff',{roughness:.22,metalness:1,vertexColors:true,envMapIntensity:1.8},BK),
 stripe:mat('#ffffff',{roughness:.7,vertexColors:true},{bk:1,c:'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.82,.76),step(.5,fract(vOP.x*2.6)));'}),
 win:winMat()});
function B(){const L={},M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion(),b={at(x=0,y=0,z=0,ry=0,s=1){M.compose(V(x,y,z),Q.setFromEuler(E.set(0,ry,0)),V(s,s,s));return b},P:(x,y,z)=>V(x,y,z).applyMatrix4(M),
 put(kind,g,c='#ffffff',x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){const m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),Array.isArray(s)?V(...s):V(s,s,s)).premultiply(M);(L[kind]=L[kind]||[]).push([g.index?g.toNonIndexed():g,m,col(c)]);return b},
 done(p){const g=new T.Group();for(const[kind,a]of Object.entries(L)){const n=a.reduce((s,q)=>s+q[0].attributes.position.count,0),pos=new Float32Array(n*3),nor=new Float32Array(n*3),op=new Float32Array(n*3),c=new Float32Array(n*3);let o=0;const v=V(),N=new T.Matrix3();
  for(const[ge,m,cc]of a){const gp=ge.attributes.position,gn=ge.attributes.normal;N.getNormalMatrix(m);for(let i=0;i<gp.count;i++,o+=3){v.fromBufferAttribute(gp,i);op[o]=v.x;op[o+1]=v.y;op[o+2]=v.z;v.applyMatrix4(m);pos[o]=v.x;pos[o+1]=v.y;pos[o+2]=v.z;v.fromBufferAttribute(gn,i).applyMatrix3(N).normalize();nor[o]=v.x;nor[o+1]=v.y;nor[o+2]=v.z;c[o]=cc.r;c[o+1]=cc.g;c[o+2]=cc.b}}
  const G=new T.BufferGeometry();for(const[nm,ar]of[['position',pos],['normal',nor],['op',op],['color',c]])G.setAttribute(nm,new T.BufferAttribute(ar,3));const me=new T.Mesh(G,M8[kind]);me.castShadow=kind!=='win';me.receiveShadow=true;g.add(me)}p.add(g);return g}};return b}

/* ---- every bulb and lamp glow in one draw ---- */
let bulbs=[];const bulb=(p,c,s=.16,k=1,on=-1)=>bulbs.push([p,hdr(c,k),s,on]);
function bulbPts(){const n=bulbs.length,g=new T.BufferGeometry(),a=new Float32Array(n*3),c=new Float32Array(n*3),q=new Float32Array(n*3);bulbs.forEach((b,i)=>{a.set([b[0].x,b[0].y,b[0].z],i*3);c.set([b[1].r,b[1].g,b[1].b],i*3);q.set([b[2],rnd()*9,b[3]],i*3)});
 g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('q',new T.BufferAttribute(q,3));
 const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:U,vertexShader:`attribute vec3 q,color;uniform float uT,uPx,uJ;varying vec3 c;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float on=q.z<0.?1.:.12+.88*smoothstep(q.z,q.z+.25,uJ)+1.6*exp(-pow((uJ-q.z-.2)*3.,2.));c=color*on*(.72+.28*sin(uT*1.9+q.y*3.));gl_Position=projectionMatrix*m;gl_PointSize=clamp(q.x*7.*length(modelViewMatrix[0].xyz)*uPx/-m.z,2.,420.);}`,
 fragmentShader:'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(.2,.1,r)*3.+pow(max(0.,1.-r),3.)*.55;gl_FragColor=vec4(c*a+smoothstep(.12,.0,r)*c.r*.8,1.);}'}));o.frustumCulled=false;o.renderOrder=5;return o}

/* ---- houses ---- */
const LW='#ffd08a',TRIM='#efe6d8';let smokes=[];
function window_(b,x,y,z,ry,w,h){const c=Math.cos(ry),s=Math.sin(ry),f=(k,g,cc,dx,dy,dz)=>b.put(k,g,cc,x+dx*c+dz*s,y+dy,z-dx*s+dz*c,0,ry,0);
 b.put('win',new T.PlaneGeometry(1,1),new T.Color(rnd(),.15+rnd()*.35,0),x+.02*s,y,z+.02*c,0,ry,0,[w,h,1]);const t=.09;
 f('wood',box(w+t*2,t,.12),TRIM,0,h/2+t/2,.03);f('wood',box(t,h,.12),TRIM,-w/2-t/2,0,.03);f('wood',box(t,h,.12),TRIM,w/2+t/2,0,.03);f('wood',box(w+.3,.09,.2),TRIM,0,-h/2-.05,.06);f('snow',rbox(w+.3,.1,.2,.05,2),'#fff',0,-h/2+.03,.09)}
function house(b,x,z,ry,o={}){const {c='#a33a2c',w=3.1,d=3.2,h=2.1,rh=1.75,s=1,door='#1f5a4a',roof='#4a2c20',lit=1}=o,y=GY(x,z)-.08;b.at(x,y,z,ry,s);shade.push([x,z,ry,w/2*s,d/2*s]);
 b.put('stone',box(w+.12,.34,d+.12),'#8a8078',0,.17,0);b.put('paint',box(w,h,d),c,0,h/2+.1,0);
 const sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(0,rh);sh.closePath();b.put('paint',new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),c,0,h+.1,-d/2);
 const a=Math.atan2(rh,w/2),L=Math.hypot(rh,w/2)+.42;for(const q of[-1,1]){const cx=q*(Math.cos(a)*L/2),cy=h+.1+rh-Math.sin(a)*L/2,nx=q*Math.sin(a),ny=Math.cos(a);b.put('wood',box(L,.12,d+.7),roof,cx+nx*.05,cy+ny*.05,0,0,0,-q*a);b.put('snow',rbox(L*.97,.3,d+.78,.14,5,.25),'#fff',cx*.96+nx*.24,cy+.05+ny*.24,0,0,0,-q*a);
  for(const e of[-1,1])b.put('wood',box(L+.05,.2,.09),TRIM,cx+nx*.0,cy-.02,e*(d/2+.36),0,0,-q*a);
  for(let i=0;i<11;i++){const l=.12+rnd()*.3;b.put('gloss',new T.ConeGeometry(.035,l,5),'#bfe0f2',q*(Math.cos(a)*L+.02),h+.1+rh-Math.sin(a)*L-l/2+.02,(i/10-.5)*(d+.5),PI)}
  for(const e of[-1,1])b.put('wood',box(.14,h,.14),TRIM,q*w/2,h/2+.1,e*d/2);
  for(let i=0;i<13;i++){const u=(i+.5)/13;bulb(b.P(q*Math.cos(a)*L*u,h+.02+rh-Math.sin(a)*L*u-.03,d/2+.45),P().lights[i%P().lights.length],.075*s,1.5)}}
 b.put('snow',taper([[0,h+rh+.33,-d/2-.38],[0,h+rh+.36,0],[0,h+rh+.33,d/2+.38]],.17,8,10),'#fff');
 b.put('wood',box(.86,1.45,.1),TRIM,0,.82,d/2+.02);b.put('wood',box(.7,1.34,.12),door,0,.78,d/2+.05);b.put('win',new T.PlaneGeometry(1,1),new T.Color(.3,.3,0),0,1.2,d/2+.12,0,0,0,[.4,.3,1]);b.put('gold',sph(.045,8,6),'#e8b04a',.26,.75,d/2+.13);
 b.put('cloth',fluff(tor(.2,.065,8,20),.03,5),'#1c5a30',0,.86,d/2+.15);for(let i=0;i<6;i++)b.put('gloss',sph(.03,6,5),'#c81828',Math.cos(i)*.2,.86+Math.sin(i)*.2,d/2+.21);
 b.put('wood',box(1.3,.09,.62),roof,0,1.78,d/2+.3,.28);b.put('snow',rbox(1.36,.17,.66,.08,3),'#fff',0,1.89,d/2+.3,.28);b.put('stone',box(1.1,.14,.6),'#8d857c',0,.1,d/2+.32);
 for(const q of[-1,1]){window_(b,q*w*.32,1.12,d/2,0,.52,.74);window_(b,q*w/2,1.2,-.55*0+d*.22,q*PI/2,.55,.74);window_(b,q*w/2,1.2,-d*.24,q*PI/2,.55,.74)}
 window_(b,0,h+.55,d/2,0,.5,.6);const cy=h+rh*.75;b.put('stone',box(.46,1.5,.46),'#9a5a48',w*.24,cy+.25,-d*.22);b.put('snow',rbox(.6,.2,.6,.09,3),'#fff',w*.24,cy+1.06,-d*.22);smokes.push(b.P(w*.24,cy+1.2,-d*.22));
 const f=b.P(0,0,d/2+1);glow.push([f.x,f.z,1.5*s,.34]);for(const q of[-1,1]){const e=b.P(q*(w/2+.8),0,0);glow.push([e.x,e.z,1.1,.16])}}
function church(b,x,z,ry){const y=gy(x,z)-.1;b.at(x,y,z,ry);shade.push([x,z,ry,1.8,3]);const c='#d9cdbb',w=3.4,d=4.6,h=2.7,rh=2.3;b.put('stone',box(w,h,d),c,0,h/2,-1);const sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(0,rh);sh.closePath();b.put('stone',new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),c,0,h,-1-d/2);
 const a=Math.atan2(rh,w/2),L=Math.hypot(rh,w/2)+.3;for(const q of[-1,1]){b.put('wood',box(L,.12,d+.3),'#35424d',q*Math.cos(a)*L/2,h+rh-Math.sin(a)*L/2+.08,-1,0,0,-q*a);b.put('snow',rbox(L*.97,.28,d+.4,.13,5,.25),'#fff',q*(Math.cos(a)*L/2+.16),h+rh-Math.sin(a)*L/2+.24,-1,0,0,-q*a);for(let i=0;i<3;i++)window_(b,q*w/2,1.6,-2.5+i*1.45,q*PI/2,.42,1.3)}
 b.put('stone',box(1.9,6,1.9),c,0,3,1.7);b.put('wood',box(2.15,.2,2.15),TRIM,0,6,1.7);b.put('snow',rbox(2.2,.16,2.2,.07,3),'#fff',0,6.14,1.7);for(const q of[-1,1])for(const e of[-1,1])b.put('wood',box(.2,1.1,.2),TRIM,q*.72,6.7,1.7+e*.72);b.put('gold',lat([[0,.5],[.16,.46],[.22,.2],[.38,0]],18),'#d99a3a',0,6.45,1.7);bulb(b.P(0,6.7,1.7),'#ffb45a',.5,.8);
 b.put('wood',new T.ConeGeometry(1.5,3.6,4),'#35424d',0,9.05,1.7,0,PI/4);b.put('snow',new T.ConeGeometry(1.2,2.9,4,6),'#fff',0,9.5,1.7,0,PI/4);b.put('gold',starGeo(.4,.3),'#ffc84a',0,11.2,1.7);bulb(b.P(0,11.2,1.7),'#ffc46a',.45,1);
 b.put('wood',box(1,1.7,.1),'#6b2a1c',0,.85,2.67);window_(b,0,2.9,2.65,0,.7,1.3);b.put('gold',tor(.5,.05),'#e0a848',0,4.6,2.67);b.put('gloss',cyl(.48,.48,.05,28),'#f4ead2',0,4.6,2.66,PI/2);b.put('gloss',box(.05,.4,.03),'#1a1614',0,4.76,2.7);b.put('gloss',box(.05,.28,.03),'#1a1614',.07,4.66,2.7,0,0,-1);const f=b.P(0,0,4);glow.push([f.x,f.z,1.8,.4])}
function lamp(b,x,z){const y=gy(x,z);b.at(x,y,z,.3);b.put('gloss',lat([[.0,0],[.16,0],[.15,.12],[.07,.22],[.05,1.9],[.08,2],[0,2]],12),'#141a22');b.put('gloss',cyl(.17,.11,.36,6),'#ffdf9c',0,2.2,0);for(let i=0;i<6;i++){const a=i/6*PI*2;b.put('gloss',box(.02,.4,.02),'#141a22',Math.sin(a)*.15,2.2,Math.cos(a)*.15)}b.put('gloss',new T.ConeGeometry(.26,.2,6),'#141a22',0,2.48,0);b.put('snow',lat([[.24,0],[.2,.1],[.08,.2],[0,.22]],14),'#fff',0,2.45,0);
 b.put('cloth',fluff(tor(.13,.045,8,16),.02,6),'#1c5a30',0,1.72,.07);bulb(V(x,y+2.2,z),'#ffa64a',.42,.95);glow.push([x,z,2,.55])}
function stall(b,x,z,ry,c){const y=gy(x,z);b.at(x,y,z,ry);shade.push([x,z,ry,1,.6]);b.put('wood',box(2,.9,.9),'#7a4a2c',0,.45,0);b.put('snow',rbox(2.1,.09,.2,.04,2),'#fff',0,.95,.42);for(const q of[-1,1])for(const e of[-1,1])b.put('wood',box(.09,2,.09),'#5b3520',q*.95,1,e*.42);b.put('stripe',box(2.3,.07,1.35),c,0,2.12,.1,.3);b.put('snow',rbox(2.2,.17,.75,.08,3,.3),'#fff',0,2.34,-.22,.3);
 const cs=['#c81828','#f0b13c','#2f7d4a','#e8dcc6','#7a3a1c'];for(let i=0;i<9;i++)b.put('gloss',sph(.1+rnd()*.05,10,8),cs[i%5],-.8+i*.2,1.02,(i%2)*.24-.08);for(let i=0;i<7;i++)bulb(b.P(-.95+i*.32,1.82,.72),i%2?'#ffb347':'#ffe0a0',.07,1.5);bulb(b.P(0,1.6,0),'#ff9a3a',.4,.5);const f=b.P(0,0,1.1);glow.push([f.x,f.z,1.2,.5])}
function snowman(b,x,z,ry,s,c){b.at(x,GY(x,z)-.05,z,ry,s);for(const[r,h]of[[.5,.42],[.37,1.06],[.27,1.55]])b.put('snow',sph(r,24,18),'#fff',0,h,0);b.put('cloth',tor(.25,.08,10,26),c,0,1.33,0,PI/2);b.put('cloth',box(.15,.5,.06),c,.16,1.08,.34,-.12,0,.14);b.put('cloth',cyl(.34,.34,.05,24),'#1b1720',0,1.75,0);b.put('cloth',cyl(.21,.2,.34,24),'#1b1720',0,1.93,0);b.put('cloth',cyl(.215,.215,.07,24),c,0,1.81,0);b.put('gloss',new T.ConeGeometry(.05,.32,10),'#ff7a14',0,1.54,.38,PI/2);for(const q of[[-.1,1.64,.235],[.1,1.64,.235],[0,1.17,.35],[0,.98,.36],[0,.6,.46]])b.put('gloss',sph(.035,8,6),'#0c0a10',...q);for(const d of[-1,1])b.put('wood',cyl(.015,.028,.62,6),'#4a2c1c',d*.58,1.22,0,0,0,-d*1.05)}
// Small helpers in pointed hats who hop and wave as you pass
function elf(p,x,z,ry,c,c2,i){const b=B();b.at(0,0,0,0,.82);for(const d of[-1,1]){b.put('gloss',rbox(.17,.15,.34,.07,3),'#3a2016',d*.12,.08,.06);b.put('cloth',cyl(.07,.07,.3,10),'#f0e6d6',d*.12,.28,0)}b.put('coat',lat([[0,.3],[.32,.33],[.3,.5],[.2,.8],[.12,.95],[0,.97]],24),c);b.put('fur',fluff(tor(.31,.05,8,22),.015,8),'#fff',0,.35,0,PI/2);b.put('gloss',tor(.255,.025,8,22),'#2a1712',0,.6,0,PI/2);b.put('gold',box(.1,.08,.03),'#ffc84a',0,.6,.27);
 b.put('cloth',sph(.22,20,16),'#f0b48c',0,1.13,.01);for(const d of[-1,1]){b.put('cloth',new T.ConeGeometry(.05,.2,8),'#f0b48c',d*.26,1.16,0,0,0,-d*1.25);b.put('gloss',sph(.026,8,8),'#120c0c',d*.075,1.15,.2);b.put('cloth',sph(.045,8,8),'#ee8474',d*.13,1.08,.165);
  const up=d>0;b.put('coat',taper([[d*.17,.84,0],[d*.34,up?.98:.7,.06],[d*.4,up?1.24:.52,.08]],[.075,.065],8,8),c);b.put('cloth',sph(.075,10,8),c2,d*.41,up?1.31:.45,.09)}
 b.put('cloth',sph(.035,8,8),'#e88a70',0,1.1,.225);b.put('gloss',new T.TorusGeometry(.05,.01,6,12,PI*.8).rotateZ(PI*1.1),'#7a2018',0,1.05,.2);b.put('coat',taper([[0,1.22,-.01],[0,1.5,-.03],[.08,1.72,-.06],[.24,1.74,-.04]],u=>.235*(1-u*.93),14,14),c2);b.put('fur',fluff(tor(.21,.05,8,22),.015,8),'#fff',0,1.24,0,PI/2+.05);b.put('fur',sph(.065,10,8),'#fff',.27,1.72,-.04);
 const g=b.done(p);g.position.set(x,gy(x,z),z);g.rotation.y=ry;g.hop=i;shade.push([x,z,0,.12,.12]);return g}

/* ---- Santa ---- */
let S;
function santa(p){const RED='#b3101d',FUR='#fffaf2',SK='#eda27c',g=grp(SANTA[0],gy(...SANTA),SANTA[1],p),bd=grp(0,0,0,g),b=B();
 for(const d of[-1,1]){b.put('gloss',rbox(.4,.3,.68,.14,4),'#17120f',d*.3,.16,.12);b.put('gloss',cyl(.2,.2,.45,18),'#17120f',d*.3,.42,0);b.put('fur',fluff(tor(.2,.075,10,24),.02,6),FUR,d*.3,.62,0,PI/2);b.put('coat',cyl(.27,.23,.4,18),RED,d*.29,.82,0)}
 const prof=[[0,.78],[.66,.78],[.76,.9],[.82,1.12],[.83,1.34],[.78,1.6],[.67,1.86],[.52,2.06],[.34,2.18],[0,2.22]];b.put('coat',smooth(lat(new T.SplineCurve(prof.map(q=>new T.Vector2(...q))).getPoints(40).map(v=>[Math.max(0,v.x),v.y]),48)),RED);
 b.put('fur',fluff(tor(.7,.12,14,56),.035,4),FUR,0,.83,0,PI/2);b.put('fur',fluff(taper([[0,.9,.79],[0,1.14,.83],[0,1.4,.835],[0,1.7,.75],[0,2,.57]],.1,24,12,.7),.03,5),FUR);
 b.put('gloss',lat([[.80,-.1],[.86,-.09],[.86,.09],[.80,.1]],56),'#15100e',0,1.2,0);for(const q of[[.36,.06,0,.13],[.36,.06,0,-.13],[.06,.3,.15,0],[.06,.3,-.15,0],[.05,.05,.05,0],[.14,.04,.06,0]])b.put('gold',rbox(q[0],q[1],.07,.02,2),'#ffcf5a',q[2],1.2+q[3],.89);
 b.done(bd);
 // head
 const hd=grp(0,2.2,.06,bd),h=B();h.put('cloth',smooth(new T.SphereGeometry(.45,36,28)),SK,0,.32,0,0,0,0,[1,1.02,.95]);h.put('cloth',sph(.115,20,16),'#e4775c',0,.3,.47,0,0,0,[1.1,.95,1]);for(const d of[-1,1]){h.put('cloth',sph(.13,18,14),'#ea8068',d*.235,.25,.33,0,0,0,[1,.85,.7]);h.put('cloth',sph(.09,14,10),SK,d*.45,.3,-.02,0,0,0,[.5,1,.8]);
  h.put('fur',fluff(taper([[d*.09,.55,.43],[d*.18,.6,.41],[d*.3,.53,.35]],u=>.028+.035*Math.sin(u*PI),10,8),.01,8),FUR)}
 // beard: rows of curled locks, then the moustache on top
 for(let r=0;r<5;r++)for(let i=0;i<13;i++){const a=(i/12-.5)*2*(1.75-r*.17)+(r%2)*.06,y=.24-r*.085,R=.43-r*.012,len=.24+.17*Math.cos(a)*(1+r*.22)+rnd()*.04,sx=Math.sin(a),cz=Math.cos(a),sw=(rnd()-.5)*.09,x0=sx*R,z0=cz*R*.95;if(Math.abs(a)<.55&&r<1)continue;
  h.put('fur',taper([[x0,y,z0],[x0*1.16+sw*.4,y-len*.35,z0*1.17+.02],[x0*1.08+sw,y-len*.75,z0*1.2+.02],[x0*.93+sw*.6,y-len,z0*1.1+.05]],u=>.095*Math.pow(Math.sin(PI*(.16+u*.84)),.8)+.004,9,8),FUR)}
 for(let i=0;i<9;i++)for(const d of[-1,1])if(i<5){const y=.3+i*.05;h.put('fur',sph(.09,10,8),FUR,d*(.42-.012*i),y,.08-i*.012,0,0,0,[.6,1,1])}
 h.put('gloss',sph(.12,18,12),'#6a0f14',0,.09,.46,.2,0,0,[1.15,.72,.5]);h.put('cloth',sph(.06,12,8),'#e06a6a',0,.045,.5,0,0,0,[1.2,.5,.5]);h.put('fur',taper([[-.19,.04,.44],[0,-.06,.5],[.19,.04,.44]],.05,8,8),FUR);
 for(const d of[-1,1])for(let j=0;j<3;j++)h.put('fur',taper([[d*.02,.225-j*.02,.475+j*.012],[d*.14,.215-j*.025,.5],[d*.29,.17-j*.035,.44],[d*(.4-j*.03),.29-j*.07,.36]],u=>.068*Math.pow(Math.sin(PI*(.22+u*.77)),.8)+.003,12,8),FUR);
 // hat
 h.put('coat',taper([[0,.48,-.03],[0,.8,-.06],[.06,1.08,-.12],[.26,1.28,-.14],[.5,1.2,-.08],[.64,.98,0]],u=>.455*Math.pow(1-u,.72)+.045,30,26),RED);h.put('fur',fluff(tor(.42,.115,14,48),.035,4),FUR,0,.62,-.03,PI/2-.1);h.put('fur',fluff(sph(.15,20,16),.03,5),FUR,.67,.88,.02);h.done(hd);
 const eyes=grp(0,.4,0,hd),e=B();for(const d of[-1,1]){e.put('gloss',sph(.062,16,12),'#1d120d',d*.155,0,.405,0,0,0,[.9,1.15,.6]);e.put('win',sph(.014,8,6),new T.Color(.3,.9,0),d*.155+.02,.03,.442)}e.done(eyes);
 for(const d of[-1,1]){} 
 // arms: shoulder pivot, elbow pivot
 const arm=d=>{const s=grp(d*.6,1.86,.02,bd),a=B();a.put('coat',taper([[0,0,0],[d*.04,-.3,.02],[d*.05,-.56,.04]],[.27,.21],12,16),RED);a.done(s);const el=grp(d*.05,-.56,.04,s),c=B();c.put('coat',taper([[0,.06,0],[0,-.2,0],[0,-.44,0]],[.22,.17],10,16),RED);c.put('fur',fluff(tor(.17,.08,10,26),.025,6),FUR,0,-.46,0,PI/2);c.put('cloth',rbox(.27,.36,.17,.085,4),'#2f9a5c',0,-.69,0);c.put('cloth',taper([[-d*.08,-.58,.03],[-d*.2,-.66,.07],[-d*.22,-.77,.08]],[.07,.06],8,10),'#2f9a5c');c.done(el);return{s,el}};
 const R=arm(-1),L=arm(1);shade.push([SANTA[0],SANTA[1],0,.5,.4]);S={g,bd,hd,eyes,R,L,hop:0};return g}
function reindeer(p,x,z,ry,red){const g=grp(x,gy(x,z),z,p);g.rotation.y=ry;const b=B(),c='#8a5530',d='#5b3520',cr='#e6d2b4';b.put('fur',taper([[0,1.25,-.72],[0,1.32,-.3],[0,1.28,.2],[0,1.36,.58]],u=>.34+.05*Math.cos(u*PI*2)-(u<.1?.12*(1-u*10):0)-(u>.88?.8*(u-.88):0),22,20),c);b.put('fur',sph(.3,20,14),c,0,1.36,.58);b.put('fur',sph(.3,20,14),c,0,1.26,-.72);b.put('fur',sph(.22,16,12),cr,0,1.22,.76);b.put('fur',sph(.12,12,10),cr,0,1.42,-1.0);
 b.put('fur',taper([[0,1.42,.6],[0,1.75,.82],[0,2.02,.92]],[.25,.17],10,14),c);for(const s of[-1,1])for(const f of[-1,1])b.put('fur',taper([[s*.17,1.2,f*.55],[s*.18,.72,f*.6],[s*.18,.16,f*.56]],u=>.14-.08*Math.min(1,u*1.7),12,10),d).put('gloss',cyl(.06,.085,.16,10),'#1c1410',s*.18,.08,f*.56);
 b.put('gloss',tor(.225,.05,10,24),'#b3101d',0,1.72,.8,PI/2-.5);for(let i=-3;i<4;i++)b.put('gold',sph(.05,10,8),'#ffc84a',Math.sin(i*.45)*.27,1.68-Math.cos(i*.45)*.06,.8+Math.cos(i*.45)*.26);b.done(g);
 const h=grp(0,2.08,.92,g),q=B();q.put('fur',sph(.23,22,16),c,0,.02,.02,0,0,0,[.92,1,1.05]);q.put('fur',taper([[0,-.02,.1],[0,-.07,.3],[0,-.1,.47]],[.19,.125],8,16),c);q.put('fur',sph(.135,16,12),cr,0,-.1,.48);q.put('gloss',sph(red?.085:.06,16,12),red?'#ff1a10':'#1c1210',0,-.05,.6);
 for(const s of[-1,1]){q.put('gloss',sph(.045,12,10),'#120b08',s*.165,.05,.2);q.put('fur',taper([[s*.16,.12,-.04],[s*.32,.2,-.05],[s*.46,.17,-.04]],u=>.075*Math.sin(PI*(.2+.8*u))+.006,8,8,.5),c);const an=[[s*.09,.2,-.02],[s*.2,.46,-.1],[s*.42,.72,-.12],[s*.44,1.02,-.02]];q.put('wood',taper(an,[.045,.018],14,8),'#c9a070');for(const[u,v]of[[[s*.17,.4,-.09],[s*.08,.62,.08]],[[s*.33,.62,-.12],[s*.22,.88,-.02]],[[s*.42,.74,-.12],[s*.64,.94,-.08]]])q.put('wood',taper([u,[(u[0]+v[0])/2,(u[1]+v[1])/2-.03,(u[2]+v[2])/2+.03],v],[.035,.013],6,7),'#c9a070')}
 q.done(h);if(red){const s=sprite('#ff2a18',.9,.8);s.position.set(0,-.05,.66);h.add(s)}g.head=h;shade.push([x,z,ry,.3,.9]);return g}
function sleigh(p,x,z,ry){const b=B();b.at(x,gy(x,z),z,ry,1.12);shade.push([x,z,ry,.8,1.3]);const s=new T.Shape();s.moveTo(-1.25,.5);s.lineTo(.75,.5);s.quadraticCurveTo(1.35,.5,1.42,1.25);s.quadraticCurveTo(1.15,.95,.7,1.0);s.quadraticCurveTo(-.1,1.0,-.45,1.35);s.quadraticCurveTo(-.8,1.95,-1.5,1.95);s.quadraticCurveTo(-1.2,1.3,-1.25,.5);
 for(const d of[-1,1]){b.put('gloss',new T.ExtrudeGeometry(s,{depth:.07,bevelThickness:.03,bevelSize:.03,bevelSegments:3,curveSegments:14}),'#a50f1c',d*.72-.035,0,0,0,-PI/2);b.put('gold',taper([[d*.76,.98,1.38],[d*.76,1.0,.7],[d*.76,1.06,.1],[d*.76,1.38,-.45],[d*.76,1.96,-1.45]],.045,30,8),'#ffc84a');
  b.put('gold',taper([[d*.62,.12,-1.5],[d*.62,.06,-.8],[d*.62,.06,.9],[d*.62,.18,1.6],[d*.62,.62,1.95],[d*.62,.95,1.75],[d*.62,.8,1.5]],.05,40,8),'#ffc84a');for(const e of[-.8,0,.8])b.put('gold',cyl(.03,.03,.45,8),'#ffc84a',d*.65,.3,e)}
 b.put('gloss',box(1.4,.07,2.1),'#7a0c16',0,.52,-.2);b.put('gloss',rbox(1.42,1.3,.1,.05,3),'#a50f1c',0,1.25,-1.3,-.18);b.put('cloth',rbox(1.3,.25,.6,.12,3),'#174a34',0,.95,-.2);
 b.put('cloth',fluff(sph(.72,28,20),.05,1.4),'#8a5a34',0,1.45,-.75,0,0,0,[1,1.05,.8]);b.put('gold',tor(.3,.04,8,20),'#ffc84a',0,2.12,-.75,PI/2);const cs=[P().o1,'#f0b13c',P().o2,'#f4ead6','#1f6b3a'];for(let i=0;i<8;i++){const a=i*1.3,r=i<5?.42:.15,y=2.1+(i>4?.3:0)+rnd()*.12,q=.34+rnd()*.14;b.put('gloss',rbox(q,q,q,.03,2),cs[i%5],Math.sin(a)*r,y,-.75+Math.cos(a)*r*.7,rnd()*.6,rnd()*3,rnd()*.6)}
 b.put('snow',rbox(1.3,.1,.5,.05,3,.3),'#fff',0,.6,.75);return b.done(p)}

 const firGeo=(NB,NN,c,fat)=>{const L=firData(1,NB,NN,c,0,0,0,.62,fat).L,n=nGeo(),ng=n.toNonIndexed(),N=ng.attributes.position.count,pos=new Float32Array(L.length*N*3),cc=new Float32Array(pos.length),nor=new Float32Array(pos.length),m=new T.Matrix4(),q=new T.Quaternion(),Y=V(0,1,0),w=V();let o=0;for(const l of L){q.setFromUnitVectors(Y,l.d);m.compose(l.p,q,V(l.w,l.l,l.w));const nn=l.d.clone().add(V(l.p.x*2,.5,l.p.z*2)).normalize();for(let i=0;i<N;i++,o+=3){w.fromBufferAttribute(ng.attributes.position,i).applyMatrix4(m);pos.set([w.x,w.y,w.z],o);nor.set([nn.x,nn.y,nn.z],o);cc.set([l.c.r,l.c.g,l.c.b],o)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(cc,3));return g};
 const plant=(geo,list,par,sh)=>{const o=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),list.length),m=new T.Matrix4();list.forEach(([x,z,h],i)=>{m.compose(V(x,GY(x,z)-.12,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),rnd()*6),V(h,h,h));o.setMatrixAt(i,m)});o.castShadow=sh;o.receiveShadow=true;o.frustumCulled=false;par.add(o)};

/* the guiding star, its trail of sparks and the burst when it arrives */
function makeMagic(group){let starG,starM,starH,trail,burst;starG=grp(0,0,0,group);starM=mesh(starGeo(.26,.34),goldStar(1.5),0,0,0,starG);starM.castShadow=false;starH=sprite('#ffc25a',3.4,1.15);starG.add(starH);
 const N=300,mk=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('q',new T.BufferAttribute(new Float32Array(N*2),2));const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:U,vertexShader:'attribute vec2 q;uniform float uPx;varying float A;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(q.x*uPx/-m.z,1.,90.);A=q.y;}',fragmentShader:'varying float A;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.,c=max(0.,1.-r);float x=pow(c,5.)*3.+pow(c,1.5)*max(0.,.12-abs(p.x)*abs(p.y)*60.)*3.;gl_FragColor=vec4(vec3(1.9,1.15,.42)*x*A,1.);}'}));o.frustumCulled=false;o.renderOrder=6;group.add(o);return o};
 trail=mk();trail.r=[...Array(N)].map(()=>[Math.random(),Math.random()-.5,Math.random()-.5,Math.random()-.5,Math.random()]);burst=mk();burst.r=[...Array(N)].map(()=>{const v=V(Math.random()-.5,Math.random()-.35,Math.random()-.5).normalize().multiplyScalar(1+Math.random()*3.4);return[v.x,v.y,v.z,Math.random()]});

 return{starG,cheer(t){burst.at=t},update(J,t,calm,starAt,first,r0,bang){starAt(J,starG.position);const seen=ss(first,first+.7,J),rest=ss(r0[0],r0[1],J);starG.scale.setScalar(Math.max(.001,seen*(1-.25*rest)*(1+.12*Math.sin(t*5))));starH.scale.setScalar(1-.5*rest);starH.material.uniforms.c.value.set('#ffc25a').multiplyScalar(1.15-.6*rest);starM.rotation.y=calm?0:t*2.4*(1-rest)+Math.sin(t)*.5*rest;
 {const P_=trail.geometry.attributes.position,Q=trail.geometry.attributes.q;trail.r.forEach((r,i)=>{const life=1+r[4]*1.7,age=((t*.9+r[0]*life)%life+life)%life,bt=J-age;if(bt<first+.3||seen<.5){Q.setXY(i,0,0);return}starAt(bt,a_);const k=.12+age*.42;P_.setXYZ(i,a_.x+r[1]*k,a_.y+r[2]*k-age*age*.22,a_.z+r[3]*k);const f=1-age/life;Q.setXY(i,(.16+r[4]*.3)*(.4+f*.6),f*(.55+.45*Math.sin(t*13+i)))});P_.needsUpdate=Q.needsUpdate=true}
 {const u=J-bang,P_=burst.geometry.attributes.position,Q=burst.geometry.attributes.q,w=burst.at!=null?t-burst.at:u;starAt(J,a_);burst.r.forEach((r,i)=>{const d=(1-Math.exp(-w*2.2))/1.3,f=w<0||w>3?0:Math.pow(1-w/3,1.5);P_.setXYZ(i,a_.x+r[0]*d,a_.y+r[1]*d-w*w*.16,a_.z+r[2]*d);Q.setXY(i,.22+r[3]*.3,f*(.5+.5*Math.sin(t*15+i)))});P_.needsUpdate=Q.needsUpdate=true;if(burst.at!=null&&w>3)burst.at=null}
}}}
const a_=V();let magic;
/* ---- put it together ---- */
let canes,crowd,fam=[],steps,arch,hopT=-9,frame=null,solo=-1,sparks;let group,inside,elves,deer,starG,signBox,land,tips,moon;
function build(){GY=gy;M8=mats();bulbs=[];glow.length=shade.length=0;smokes=[];elves=[];deer=[];group=new T.Group();inside=grp(0,0,0,group);reseed(21);const b=B(),p=P();
 // main street, square, back lanes
 const H=[[-5.1,15.4,PI/2,'#a8321f'],[5.2,14.6,-PI/2,'#2e6f73'],[-5.2,11.1,PI/2,'#d9a441'],[5.2,10.2,-PI/2,'#b5452c'],[-5.5,6.6,PI/2-.15,'#3f6a8a'],[5.9,5.8,-PI/2+.2,'#e3d3b4'],[-10.3,2.2,PI/2,'#b83a24'],[10.8,1.2,-PI/2,'#cf8f35'],[-10,-3.2,PI/2-.35,'#47795a'],[10.2,-4,-PI/2+.35,'#a8321f'],[-8.4,-9.6,.75,'#dcc7a0'],[9,-9.6,-.7,'#35687e'],[-11.8,12,2,'#7c4a2c'],[16,10.8,-1.9,'#3f6a8a'],[-16.5,6.5,1.5,'#c98a3a'],[17,5,-1.5,'#b83a24'],[17,-3,-1.7,'#dcc7a0'],[-17,-1,1.6,'#a8321f']];
 H.forEach(([x,z,r,c],i)=>house(b,x,z,r,{c,rh:1.6+(i*7%5)*.14,h:2+(i*3%4)*.13,door:['#1f5a4a','#7d1420','#25406b','#5b3018'][i%4],roof:['#4a2c20','#3a3f4a','#5a2d22'][i%3]}));
 church(b,-15.2,-11,.85);house(b,0,-22.4,0,{c:'#8f2f1e',w:4.4,d:3,h:2.5,rh:2.2,door:'#174a34'});
 for(const[x,z]of[[-2.7,17.6],[2.7,17.2],[-2.75,13.2],[2.75,12.4],[-2.8,8.9],[3,8],[-4.9,-1.6],[4.6,-4.2],[-4.4,4.2],[-3.1,-8.6],[3.2,-9],[-3.6,-13.4],[3.9,-13.2],[6.9,2.7]])lamp(b,x,z);
 stall(b,-6.6,-3.6,.9,'#b3101d');stall(b,7,-1.6,-1.1,'#1f6b4a');stall(b,-6.9,1.4,1.4,'#c98a1f');snowman(b,-2.1,10.3,.7,.8,'#b3101d');snowman(b,5.2,-7.4,-.5,1,'#1f5a8a');snowman(b,-3.8,-10.6,.4,.9,'#1f6b3a');
 // lights strung across the street
 const wire=[];for(const[z,z2]of[[16.4,16],[13.4,13],[10.6,10.2],[8,7.6]]){const n=22;for(let i=0;i<=n;i++){const u=i/n,x=-3.55+7.1*u,y=3.35-Math.sin(u*PI)*.62,zz=z+(z2-z)*u;wire.push([x,y,zz]);if(i&&i<n)bulb(V(x,y-.07,zz),['#ff3a2a','#ffc04a','#3ad06a','#4a9cff','#ffc04a'][i%5],.1,1.5)}b.at();b.put('gloss',taper(wire.splice(0),.012,22,4),'#101418')}
 // the great tree
 const TH=9,tr=fir(TH,group,TREE[0],0,TREE[1],p.fir,false),D=firData(TH,170,2,p.fir,TREE[0],0,TREE[1]),cs=[p.o1,'#f0b13c',p.o2,'#e9eef5'];
 for(const t of D.tips)if(t.t<.9){b.at();b.put('gold',sph(.13+rnd()*.06,14,10),cs[Math.floor(rnd()*4)],t.p.x,t.p.y-.16,t.p.z)}
 for(let i=0;i<330;i++){const q=i/330*.95,a=i*.33,r=TH*.36*Math.pow(1-q,.82)*.98+.1;bulb(V(TREE[0]+Math.cos(a)*r,TH*(.12+.85*q)-r*.28+.18,TREE[1]+Math.sin(a)*r),p.lights[i%p.lights.length],.085,2,17.4+q*3.2)}
 b.at();b.put('gold',starGeo(.62,.32),'#ffcf5a',TREE[0],TH*1.03,TREE[1]);b.put('snow',lat([[0,.32],[.7,.26],[1.3,.1],[1.7,-.05]],30),'#fff',TREE[0],0,TREE[1]);bulb(V(TREE[0],TH*1.03,TREE[1]),'#ffbe5a',1.1,1.1,20.6);shade.push([TREE[0],TREE[1],0,1,1]);for(let i=0;i<8;i++)glow.push([TREE[0]+Math.sin(i*.785)*3.2,TREE[1]+Math.cos(i*.785)*3.2,1.5,.22]);
 for(let i=0;i<13;i++){const a=i*.62+.3,r=2.5+rnd()*.7,s=.4+rnd()*.35;gift(group,TREE[0]+Math.sin(a)*r,gy(TREE[0],TREE[1])+.02,TREE[1]+Math.cos(a)*r,s,cs[i%4],['#f3bd4d','#fff3dc','#b3101d'][i%3],rnd()*2,'#fff3dc')}
 // Santa's place
 const s0=grp(0,0,0,group);santa(s0);deer=[reindeer(s0,-2.75,-17.9,.55,true),reindeer(s0,-4.6,-19.2,.75,false)];sleigh(s0,3.3,-18.6,-.5);glow.push([0,-15.3,2.6,.5],[-2.4,-16.4,1.6,.3],[2.6,-16.4,1.8,.35]);
 canes=grp(0,0,0,s0);for(const d of[-1,1])cane(canes,d*2.35-.0,gy(2.3,-15)-.05,-15.3,.62,d*-.05);fam=[];frame=null;KEYS[KEYS.length-1]=[...KEYS0[KEYS0.length-1]];crowd=grp(0,0,0,s0);steps=null;arch=null;
 signBox=grp(0,gy(0,-15.1)-.18,-15.1,s0);
 // firs between the houses, clear of the flight path
 const path=[],v=V();for(let t=T1;t<=END;t+=.12)path.push(spline(KEYS0,1,V(),t));const spots=[];for(let i=0;i<900&&spots.length<54;i++){const a=rnd()*PI*2,r=7+rnd()*16.4,x=Math.sin(a)*r,z=Math.cos(a)*r,h=2.4+rnd()*3.2;if(shade.some(q=>Math.hypot(x-q[0],z-q[1])<Math.max(q[3],q[4])+1.15+h*.1)||Math.abs(x)<4.2&&z>5||Math.abs(x)<6&&z<-6||Math.hypot(x-TREE[0],z-TREE[1])<6.5||path.some(q=>Math.hypot(x-q.x,z-q.z)<1.7&&q.y<h+1.2)||spots.some(q=>Math.hypot(x-q[0],z-q[1])<1.7))continue;spots.push([x,z,h])}
 plant(firGeo(84,15,p.fir,1.6),spots,group,true);for(const[x,z]of spots)shade.push([x,z,0,.1,.1]);
 const far=[];for(let i=0;i<115;i++){const a=rnd()*PI*2,r=31+Math.pow(rnd(),1.4)*44;far.push([Math.sin(a)*r,Math.cos(a)*r,5+rnd()*6])}plant(firGeo(50,11,p.far,2.1),far,inside,false);
 for(const[x,z,r,c,c2]of[[-2.2,14.6,1.2,'#1f6b3a','#b3101d'],[2.3,10.9,-.9,'#b3101d','#1f6b3a'],[-3.1,6.2,.9,'#25508a','#c98a1f'],[4.6,-5.6,-.7,'#1f6b3a','#b3101d'],[-2.5,-14.4,.5,'#1f6b3a','#b3101d'],[2.6,-14.3,-.5,'#b3101d','#1f6b3a']])elves.push(elf(group,x,z,r,c,c2,elves.length));
 b.done(group);group.add(bulbPts());
 const street='{float s=smoothstep(2.6,1.5,abs(vOP.x+sin(vOP.z*.5)*.25))*smoothstep(3.2,6.,vOP.z)*smoothstep(24.,19.,vOP.z);float c=smoothstep(7.4,5.,length(vOP.xz-vec2(-.5,1.)))+smoothstep(2.4,1.2,abs(vOP.x+sin(vOP.z*.7)*.3))*smoothstep(-3.,-5.,vOP.z)*smoothstep(-16.,-12.,vOP.z);s=clamp(s+c,0.,1.);float n=fbm(vOP*vec3(2.2,1.,2.2));diffuseColor.rgb*=1.-s*(.12+.5*smoothstep(.42,.62,n)*.55);}';
 const gm=mat(p.snow,{roughness:.85,envMapIntensity:.3,vertexColors:true},{snow:1,e:'totalEmissiveRadiance+=vColor*(.75+.5*fbm(vOP*3.));',z:street});
 for(const[g,par]of[[polar(0,25,220,72),group],[polar(25,150,110,40),inside]]){const m=mesh(g,gm,0,0,0,par);m.castShadow=false}
 { // far mountains
 const pt=[],ix=[];for(let i=0;i<=180;i++){const a=i/180*PI*2,x=Math.sin(a),z=Math.cos(a),h=12+9*Math.abs(Math.sin(a*5+1))+5*Math.abs(Math.sin(a*13))+2*Math.sin(a*37);pt.push(x*138,-4,z*138,x*146,h,z*146);if(i<180){const q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pt,3));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:col(p.bg2).multiplyScalar(.72),side:T.DoubleSide,fog:false}));inside.add(m)}
 // chimney smoke
 group.add(k.pts(smokes.length*9,i=>{const s=smokes[i%smokes.length];return[s.x,s.y,s.z,1,((i/smokes.length|0)+(i%7)*.13)/9]},'float a=fract(uT*.06+s);p+=vec3(sin(a*5.+s*9.)*.16+a*.7,a*2.3,a*.2);sz=.22+a*.85;al=.15*sin(a*3.14);','#b9c2d6',false));
 // guiding star with its trail of sparks
 sparks=grp(0,0,0,group);magic=makeMagic(sparks);({starG}=magic);
 // snowfall: inside the glass, then all round the camera
 const wind='float v=.7+s*.8;p.y-=uT*v;p.x+=sin(uT*.5+s*40.)*.5+uG*sin(s*70.+uT)*2.;p.z+=cos(uT*.4+s*30.)*.4;';
 snowA=k.pts(620,()=>[rnd()*50,rnd()*50,rnd()*50,.26+rnd()*.3,rnd()],wind+'p=mod(p,50.)-25.;p.y+=18.;p.x+=uG*sin(uT*7.+s*50.)*1.5;p.y+=uG*(sin(uT*5.+s*90.)*2.5+2.);al=(1.-smoothstep(27.,29.5,length(p-vec3(0.,18.4,0.))))*step(.2,p.y)*min(uS,1.);','#ffffff',false,1.1);
 snowB=k.pts(2300,()=>[rnd()*26,rnd()*26,rnd()*26,(rnd()<.14?.2+rnd()*.14:.085+rnd()*.085),rnd()],wind+'p=mod(p-cameraPosition,26.)-13.;al=smoothstep(13.,9.,length(p))*smoothstep(.4,1.6,length(p))*.9;p+=cameraPosition;','#ffffff',false,1.15);group.add(snowA);inside.add(snowB);
 return group}
let snowA,snowB;
const starAt=(t,o)=>{spline(STAR,1,o,Math.max(STAR[0][0],t));const w=t<17.3?ss(T1-2,T1+1,t)*(1-ss(16,17.3,t))*.55:0;o.x+=Math.sin(t*3.1)*w;o.y+=Math.cos(t*3.1)*w;return o};

/* ---- your family, gathered round Santa as for a photo. The tallest stand beside him, everyone else in rows in front, small ones first ---- */
function places(list){const n=list.length,sz=c=>parseInt(c[0],36)||0,by=list.map((c,i)=>i).sort((a,b)=>Math.min(3,sz(list[a]))-Math.min(3,sz(list[b]))||a-b),big=by.filter(i=>sz(list[i])<2).length,side=n<3?n:Math.min(4,n>4&&n<7?2:4,Math.max(2,big)),out=[],rest=by.slice(side),R=Math.ceil(rest.length/5.4),rows=[];
 for(let r=0,left=rest.length,k=0;r<R;r++){let m=Math.floor(left/(R-r));if(!r&&R>1)m-=m%2;rows.push(rest.slice(k,k+m));k+=m;left-=m}
 const lift=r=>r*.2,z0=-16.1,top=lift(R),y0=gy(0,z0)+top;by.slice(0,side).sort((a,b)=>a-b).forEach((i,k)=>{const lf=Math.ceil(side/2),d=k<lf?-1:1,c=k<lf?lf-1-k:k-lf;out[i]={x:d*((R===1&&side<4?Math.max(1.75,(rest.length-1)*.52+1.05):1.75)+c*.98),y:y0,z:z0+c*.3,ry:-d*.12}});
 const bank=R?[[z0-.1,y0,side>2?7.4:5.6]]:[];rows.forEach((a,r)=>{const z=z0+1.2+r*1.12,y=gy(0,z)+lift(R-1-r),w=Math.min(1.05,4.7/Math.max(1,a.length-1)),gap=!r&&R>1?.42:0; // keep the view of Santa's face free; left to right as in the list
  a.sort((p,q)=>p-q).forEach((i,k)=>out[i]={x:(k-(a.length-1)/2)*w+Math.sign(k-(a.length-1)/2)*gap,y,z:z+(k%2)*.16,ry:-(k-(a.length-1)/2)*.05});if(r<R-1)bank.push([z,y,(a.length-1)*w+1.5])});return{out,bank,R,side}}
function setFamily(list){const was=fam,had=!!was.length,n=list.length;hopT=-9;fam=list.map((c,i)=>{const j=was.findIndex(r=>r&&r.code===c&&r.i===i);if(j>=0){const r=was[j];was[j]=null;return r}const r=api.folk(c,i);r.code=c;crowd.add(r.g);return r});for(const r of was)if(r){r.g.removeFromParent();r.g.traverse(o=>o.geometry&&o.geometry.dispose())}
 const L=places(list);fam.forEach((r,i)=>{r.at=L.out[i];r.g.position.set(r.at.x,r.at.y,r.at.z);r.g.rotation.y=r.at.ry});
 for(const o of[steps,arch])if(o){o.removeFromParent();o.traverse(q=>q.geometry&&q.geometry.dispose())}steps=arch=null;const sy=gy(0,-16.9);
 if(n){const b=B();for(const[z,y,w]of L.bank){const h=y-gy(0,z)+.3;if(h>.35)b.put('snow',rbox(w,h,1.25,.14,4,.25),'#fff',0,y-h/2+.02,z)}steps=b.done(crowd);
  const a=B();for(const d of[-1,1]){a.put('stripe',cyl(.12,.14,5.3,14),'#c4122a',d*2.25,sy+2.6,-17.05);a.put('snow',sph(.2,12,8),'#fff',d*2.25,sy+5.3,-17.05,0,0,0,[1,.6,1])}arch=a.done(crowd)}
 S.lift=n?places(list).R*.2:0;signBox.position.set(0,n?sy+3.95+S.lift:gy(0,-15.1)-.18,n?-16.95:-15.1);if(arch)arch.position.y=S.lift;canes.visible=!n;
 elves.slice(4).forEach((g,i)=>{if(n)g.position.set((i?1:-1)*4.7,0,-13.2);else g.position.set(i?2.6:-2.5,0,i?-14.3:-14.4)});
 const K=KEYS[KEYS.length-1],K0=KEYS0[KEYS0.length-1],R=L.R;K[2]=n?3.1+R*.42:K0[2];K[3]=K0[3]+(n?R*.45:0);K[5]=n?3.55:K0[5];const half=Math.max(...L.out.map(q=>(Math.abs(q.x)+.62)*11.9/(K[3]-q.z)),2.6);
 frame=n?{nh:7.3+R*.35,nw:Math.max(5.6,half*2),ph:4.6+R*.35,pw:Math.max(5.2,half*2.12),dy:1.15+R*.12}:null;return had!==!!n}

function update(J,t,dt,calm){if(fam.length)fam.forEach((r,i)=>{const c=t>hopT?t-hopT:9,on=J>17,hop=calm||c>3?0:Math.exp(-c*.9),w=calm?(i%3?0:1):Math.max(ss(3,2.4,c),ss(-.1,.35,Math.sin(t*.55+i*2.1)));r.g.visible=on&&!(fam[solo]&&i!==solo&&r.at.z>fam[solo].at.z+.3);if(!on)return;api.folkPose(r,t,w,hop,calm);r.g.position.y=r.at.y+Math.max(0,Math.sin(t*6+i*1.3))*hop*.32});magic.update(J,t,calm,starAt,STAR[0][0],[23.8,24.5],24.15,T1-2.6);
 for(const g of elves){const h=calm?0:Math.max(0,Math.sin(t*5+g.hop*1.7))*.22;g.position.y=gy(g.position.x,g.position.z)+h;g.children.forEach(c=>c.rotation.z=calm?0:Math.sin(t*2.5+g.hop)*.07)}
 deer.forEach((d,i)=>{if(!calm){d.head.rotation.x=.06+Math.sin(t*.9+i*2)*.09;d.head.rotation.y=Math.sin(t*.5+i*1.4)*.22+(i?.1:-.15)}});
 // Santa turns from his sleigh to you, catches the star, and waves
 const q=calm?0:t,turn=ss(21.2,23.2,J),wave=ss(23,23.8,J),got=ss(22.6,23.9,J);S.hop*=Math.exp(-dt*2.2);const hop=Math.abs(Math.sin(t*9))*S.hop*.35;
 S.g.rotation.y=(1-turn)*1.25+Math.sin(q*.6)*.05;S.g.position.y=gy(...SANTA)+(S.lift||0)+hop;const br=Math.sin(q*1.9)*.012;S.bd.scale.set(1+br,1-br*.6,1+br);S.bd.rotation.z=Math.sin(q*1.25)*.022;
 S.hd.rotation.set(-.02+Math.sin(q*1.25+1)*.03+hop*.2,-.12*got*Math.max(0,Math.sin(q*.45))+(1-turn)*.2,Math.sin(q*1.25)*.06);S.eyes.scale.y=calm?1:Math.max(.08,1-Math.exp(-(((q%3.7)-.2)**2)*220));
 S.R.s.rotation.set(-.2*wave,0,-.32-wave*1.42);S.R.el.rotation.set(-.25,0,-wave*(1.3+Math.sin(q*(5+S.hop*4))*.36)-.25*(1-wave));
 S.L.s.rotation.set(-.25-got*.5,0,.32+got*.3);S.L.el.rotation.set(-.35-got*1.55,0,got*.15)}
const api={build,update,setFamily,solo(i){solo=i;sparks.visible=snowB.visible=i<0},head:(i,o,y)=>fam[i]&&(y!=null||fam[i].g.visible)?fam[i].hd.localToWorld(o.set(0,y??(fam[i].size<.6?.62:.52),0)):null,get frame(){return frame},T1,END,E:V(...KEYS[0].slice(1,4)),SANTA,gy,get group(){return group},get inside(){return inside},get sign(){return signBox},get snowA(){return snowA},get star(){return starG},
 pos:(t,o,v0)=>spline(KEYS,1,o,t,v0),look:(t,o)=>spline(KEYS,4,o,t),cheer(t){S.hop=1;hopT=t;magic.cheer(t)},lookUp:1.8,
 tools:{V,PI,cl,ss,spline,B,rbox,smooth,taper,fluff,sph,box,cyl,tor,lat,window_,house,bulb,bulbPts,glow,shade,firGeo,plant,makeMagic,snowman,begin(ground){GY=ground;M8=mats();bulbs=[];glow.length=shade.length=0;smokes=[]},get smokes(){return smokes},end(){GY=gy}}};return api};
