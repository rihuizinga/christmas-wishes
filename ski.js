// The ski journey: the slopes of Fanningberg (Lungau, Salzburg), with skiers you dress yourself.
// The mountain is a disc of radius 130. Seen through the glass it is shown at a fifth of its size; it takes full size as the lens passes through.
window.SkiKit={// what the editor offers. Order matters: links store positions in these lists, so only ever add at the end.
 colors:[['Red','#c4122a'],['Orange','#ee6a14'],['Yellow','#f2bd1d'],['Green','#1f8a4a'],['Mint','#7fd6bb'],['Sky','#3aa0e0'],['Navy','#1c2f66'],['Purple','#6b3fa0'],['Pink','#ec6a9f'],['White','#f3f1ea'],['Grey','#7d8794'],['Black','#1b1c22']],
 skin:[['Porcelain','#f6cdb2'],['Light','#edb48f'],['Olive','#cf9465'],['Brown','#9a623c'],['Dark','#5f3a26']],
 hair:[['Blonde','#e2b65c'],['Ginger','#b9551f'],['Brown','#5a3318'],['Black','#17120f'],['Grey','#b9b8b4']],
 size:['Adult','Teen','Child','Toddler'],look:['Plain','Stripes','Two-tone','Nordic knit'],hat:['Helmet and goggles','Bobble hat','Santa hat','Reindeer helmet','Headband','No hat'],cut:['Short hair','Long hair','Braids','Santa beard','Beard'],ride:['Skis','Snowboard'],
 // size, jacket, second colour, look, trousers, hat, hat colour, skin, hair, cut, ride, ride colour
 keys:['size','jacket','trim','look','legs','hat','hatc','skin','hairc','cut','ride','ridec'],
 start:['009260912005','058391800102','223163011211'],
 max:5,maxFam:20};
window.Ski=(k,vil)=>{
const {T,mat,snowMat,P,U,col,hdr,rnd,reseed,mesh,grp,NOISE,sprite,brass}=k,{V,PI,cl,ss,spline,B,rbox,smooth,taper,fluff,sph,box,cyl,tor,lat,house,bulb,bulbPts,glow,shade,firGeo,plant,makeMagic,snowman}=vil.tools,SK=SkiKit;
const T1=vil.T1,END=27,TOP=-88,FIN=60,MINI=.19,mix=(a,b,k)=>a+(b-a)*k;
/* ---- the mountain ---- */
const px=z=>Math.sin(z*.052+.6)*5*ss(FIN,FIN-26,z)*ss(TOP-8,TOP+18,z); // middle of the piste
const LIFT=22,KICK=-14; // lift line x, jump z
const hills=(x,z)=>Math.sin(x*.11+z*.07)*Math.cos(z*.09-x*.05)*1.6+Math.sin(x*.31+1)*Math.sin(z*.27)*.5;
function gy(x,z){const r=Math.hypot(x,z),d=x-px(z),a=Math.abs(d),off=ss(8,22,a);let y=50*(1-ss(TOP-26,FIN+4,z))*.96+50*.04*(1-ss(TOP,FIN,z));y+=Math.sin(z*.16)*.55*ss(FIN,FIN-20,z);
 y+=off*(hills(x,z)+Math.max(0,a-12)*.17*ss(FIN+20,FIN-50,z));y+=ss(34,95,a)*22*ss(70,-10,z);y-=ss(-94,-128,z)*18;
 if(a<4.6&&z>KICK-9&&z<KICK)y+=1.35*Math.pow((z-KICK+9)/9,2)*ss(4.6,3.2,a);
 return y*ss(131,112,r)-1.5*ss(118,130,r)}
const flat=(x,z)=>{let y=gy(x,z);if(Math.abs(x-px(z))<4.6&&z>KICK-9&&z<KICK)y-=1.35*Math.pow((z-KICK+9)/9,2)*ss(4.6,3.2,Math.abs(x-px(z)));return y};

/* ---- skiers' run ---- */
const GO=11.7,ST=24.3,TB=[0];for(let i=1;i<=200;i++){const u=i/200;TB.push(TB[i-1]+ss(-.02,.2,u)*(1-ss(.84,1,u)))} // speed builds up, then a hard stop
const run=t=>{const u=cl((t-GO)/(ST-GO))*200,i=Math.min(199,u|0);return TOP+(FIN-TOP)*(TB[i]+(TB[i+1]-TB[i])*(u-i))/TB[200]};
let N=1,riders=[],cfg=[];
const airT=z=>cl((z-KICK)/24);
function place(i,t,o){const lag=i*.22,tt=t-lag*(1-ss(ST-3,ST,t)),z0=run(tt),lane=((i%2?1:-1)*(1.05+(i>>1)*1.6))*(N>1?1:0),e=ss(ST-3.2,ST-.4,t),fx=(i-(N-1)/2)*(N>4?1.16:N>3?1.32:1.55),z=mix(z0,FIN+(N>2&&i%2?.45:0),e*ss(FIN-30,FIN,z0)),am=2.3*ss(TOP+4,TOP+26,z)*(1-ss(KICK-22,KICK-6,z)+ss(KICK+26,KICK+40,z))*(1-e);
 const x=mix(px(z)+lane*mix(.6,1,ss(TOP,TOP+20,z))+Math.sin(z*.21+i*.5)*am,fx,e);let y=gy(x,z),air=0;if(z>KICK&&z<KICK+24){const u=airT(z),y0=flat(x,KICK)+1.35,y1=gy(x,KICK+24);const a=y0+(y1-y0)*u+4.3*4*u*(1-u)*.62;if(a>y){air=1;y=a}}
 if(tt<GO){const q=(i-(N-1)/2)*(N>4?1.5:1.9);return o.set(q,gy(q,TOP),TOP)}
 return o.set(mix((i-(N-1)/2)*(N>4?1.5:1.9),x,ss(TOP,TOP+9,z)),y,z)}
const v1=V(),v2=V(),v3=V(),foc=(t,o)=>{o.set(0,0,0);for(let i=0;i<N;i++)o.add(place(i,t,v1));return o.multiplyScalar(1/N)};
/* ---- lift ---- */
const PY=[[42,10],[8,9],[-26,9],[-60,9]],lz=z=>{const a=[[46,gy(LIFT,46)+4],...PY.map(p=>[p[0],gy(LIFT,p[0])+p[1]]),[-86,gy(LIFT,-86)+4.6]];for(let i=0;i<a.length-1;i++)if(z<=a[i][0]&&z>=a[i+1][0]){const u=(a[i][0]-z)/(a[i][0]-a[i+1][0]);return mix(a[i][1],a[i+1][1],u)-Math.sin(u*PI)*1.1}return a[a.length-1][1]};
const chairZ=t=>-30-(t-7)*7.2;

/* ---- camera ---- */
let KEYS,STAR;const LOOK=2.3;
function plan(){const f=V(),K=[];const c=(t,x,y,z,a,b,d)=>K.push([t,x,y,z,a,b,d]);
 c(4.4,-6,58,96,2,20,-40);c(6,8,48,44,14,30,-40);
 const ride=(t,dx,dy,dz,ax)=>{const z=chairZ(t),y=lz(z)-3.1;const q=N>4?1.4:N>3?1.3:N>2?1.2:1;c(t,LIFT+dx*q,y+dy*q,z+dz*q,LIFT+ax,y+.9,z)};
 ride(7.3,-7.5,2.6,-5,-1.1);ride(8.4,-4.6,1.2,-5.2,-1.5);ride(9.4,-7,2.6,-3.4,N>2?-.4:-1);const sq=N>4?1.65:N>3?1.45:N>2?1.25:1;
 const ty=gy(0,TOP);c(10.7,-3/sq,ty+3.2,TOP+9.5*(sq*.5+.5),N>2?.9:.3,ty+1.9,TOP-2);c(11.9,-.6,ty+1.5,TOP+7.2*sq,0,ty+1.2,TOP);
 const rel=(t,x,y,z,ax=0,ay=1,az=0)=>{foc(t,f);c(t,f.x+x,Math.max(f.y+y,gy(f.x+x,f.z+z)+.8),f.z+z,f.x+ax,f.y+ay,f.z+az)};
 rel(13.2,.6,2.3,10.5*(N>4?1.15:1));rel(14.4,-2.4,2.2,11.6);rel(15.8,-3,1.2,12);const TK=tk();rel(TK+.35,-2.4,-1,12,0,1.6);rel(TK+1.1,-1,-2.4,11.6,0,1.3);rel(TK+1.9,1,.2,11.8,0,.9);rel(21.4,.6,2,12);rel(22.6,.2,2.3,12,0,1.4);
 const gy1=gy(0,FIN);c(24.4,-.5,gy1+2.1,FIN+11.6,0,gy1+LOOK,FIN);c(END,0,gy1+2.3,FIN+12.5,0,gy1+LOOK,FIN);KEYS=K;
 STAR=[];const s=(t,x,y,z)=>STAR.push([t,x,y,z]);s(4.6,0,40,20);s(5.8,14,30,-8);for(const t of[7,8,9,9.8]){const z=chairZ(t)-7;s(t,LIFT-1.5,lz(z)-1.2,z)}s(10.6,1,ty+6.6,TOP-3);s(11.5,1.4,ty+3.8,TOP+3);for(let t=12.4;t<22.5;t+=.9){foc(Math.min(ST,t+.1),f);const fly=f.z>KICK-4&&f.z<KICK+26;s(t,f.x+Math.sin(t*2.1)*2.6,Math.max(f.y,gy(f.x,f.z))+(fly?4:3.5)+Math.sin(t*3)*.4,f.z-1)}
 s(23.4,3.6,gy1+5.2,FIN+3);s(24.6,2.1,gy1+5.6,FIN+1);s(25.6,0,gy1+5.25,FIN-.6);s(END+2,0,gy1+5.25,FIN-.6)}
const starIn=[[T1-2.6,2.5,17,33],[T1-1.4,.5,14,24],[T1+1,-1,12,8]]; // outside the glass the star still flies in ahead of you

/* ---- a skier ---- */
const at=(c,n)=>{const i=SK.keys.indexOf(n);return parseInt(c[i],36)||0},C=(a,i)=>(a[i]||a[0])[1];
function skier(c,i,folk){const J=C(SK.colors,at(c,'jacket')),J2=C(SK.colors,at(c,'trim')),L=C(SK.colors,at(c,'legs')),H=C(SK.colors,at(c,'hatc')),R=C(SK.colors,at(c,'ridec')),S=C(SK.skin,at(c,'skin')),HR=C(SK.hair,at(c,'hairc')),look=at(c,'look'),hat=at(c,'hat'),cut=at(c,'cut'),board=!folk&&at(c,'ride')===1,helm=hat===0||hat===3&&!folk,size=[1,.88,.68,.52][at(c,'size')]||1,hb=[1,1.05,1.26,1.5][at(c,'size')]||1,DK='#17181d';
 const g=new T.Group(),lean=grp(0,0,0,g),turn=grp(0,0,0,lean);g.scale.setScalar(size*1.16);
 // skis or board
 const feet=grp(0,0,0,lean);if(board){const b=B();b.put('gloss',taperBoard(.17,1.62,.05),R,0,.03,0);b.put('gloss',box(.2,.012,.5),J2,0,.062,0);for(const d of[-1,1])b.put('gloss',rbox(.26,.05,.2,.02,2),DK,0,.085,d*.3);b.done(feet)}
 else if(!folk)for(const d of[-1,1]){const b=B(),s=grp(d*.15,0,0,feet);b.put('gloss',taperBoard(.055,1.75,.13),R,0,.03,0);b.put('gloss',box(.05,.012,.6),J2,0,.05,.25);b.put('gloss',box(.07,.05,.34),DK,0,.075,-.02);b.done(s)}
 // legs: hip pivot, knee pivot
 const hip=grp(0,.98,0,turn),leg=d=>{const a=grp(d*.115,0,0,hip),b=B();b.put('coat',taper([[0,.05,0],[0,-.2,.015],[0,-.43,0]],[.135,.105],8,14),L);if(look===2)b.put('coat',taper([[d*.05,.0,0],[d*.05,-.2,.015],[d*.045,-.41,0]],[.1,.075],6,10),J2);b.done(a);const kn=grp(0,-.42,0,a),s=B();s.put('coat',taper([[0,.03,0],[0,-.18,-.01],[0,-.33,0]],[.108,.118],8,14),L);s.done(kn);const ft=grp(0,-.4,0,kn),f=B();f.put('gloss',rbox(.16,.16,.31,.06,3),DK,0,-.02,.05);f.put('gloss',cyl(.088,.098,.17,14),DK,0,.09,-.01);for(const y of[-.02,.07])f.put('gold',box(.12,.018,.02),'#d9dde4',0,y,.2-(y>0?.1:0));f.done(ft);return{a,kn,ft}},LL=leg(-1),LR=leg(1);
 // jacket
 const tor_=grp(0,.02,0,hip),b=B();b.put('coat',smooth(lat(new T.SplineCurve([[0,-.1],[.19,-.1],[.215,-.02],[.2,.12],[.225,.3],[.215,.43],[.12,.53],[0,.55]].map(q=>new T.Vector2(...q))).getPoints(26).map(v=>[Math.max(0,v.x),v.y]),30)),J,0,0,0,0,0,0,[1,1,.78]);
 const band=(y,r,h,cc,kd='coat')=>b.put(kd,smooth(lat([[r-.03,-h/2],[r,-h/2],[r+.004,0],[r,h/2],[r-.03,h/2]],30)),cc,0,y,0,0,0,0,[1,1,.79]);
 if(look===1)for(const y of[.06,.2,.34])band(y,[.208,.216,.23][Math.round((y-.06)/.14)],.055,J2);if(look===2)band(.36,.231,.2,J2);
 if(look===3){band(.3,.23,.15,J2);for(let j=0;j<16;j++){const a=j/16*PI*2;b.put('cloth',sph(.02,5,4),J,Math.sin(a)*.234,.3,Math.cos(a)*.186,0,a,PI/4,[1,1,.5]);for(const e of[-1,1])b.put('cloth',sph(.011,5,4),J,Math.sin(a+.2)*.234,.3+e*.045,Math.cos(a+.2)*.186)}for(const y of[.13,.44])band(y,y>.3?.216:.21,.022,J2)}
 b.put('gloss',box(.014,.5,.012),look?DK:J2,0,.17,.176,.05);b.put('coat',tor(.1,.036,8,20),look===2?J2:J,0,.53,0,PI/2);b.put('gloss',box(.05,.012,.01),DK,.1,.36,.172,0,.3,.1);b.done(tor_);
 const arm=d=>{const s=grp(d*.225,.42,0,tor_),a=B();a.put('coat',taper([[0,.02,0],[d*.02,-.13,0],[d*.02,-.27,0]],[.09,.075],7,12),look===2?J2:J);a.done(s);const el=grp(d*.02,-.27,0,s),e=B();e.put('coat',taper([[0,.03,0],[0,-.12,0],[0,-.24,0]],[.077,.066],7,12),J);if(look===1||look===3)e.put('coat',tor(.066,.018,6,14),J2,0,-.12,0,PI/2);e.put('cloth',rbox(.1,.13,.11,.045,3),DK,0,-.3,.005);e.put('cloth',sph(.03,8,6),DK,-d*.05,-.28,.04);e.done(el);
  const pole=grp(0,-.3,.02,el);if(!board&&!folk){const p=B();p.put('gloss',cyl(.011,.008,1.02,7),'#c9ced6',0,-.4,0);p.put('gloss',cyl(.02,.018,.13,8),R,0,.05,0);p.put('gloss',cyl(.045,.045,.012,12),R,0,-.83,0);p.done(pole)}return{s,el,pole}},AL=arm(-1),AR=arm(1);
 // head
 const hd=grp(0,.6,.01,tor_),h=B();hd.scale.setScalar(hb);h.put('cloth',cyl(.06,.075,.1,12),S,0,.0,0);h.put('cloth',sph(.165,26,20),S,0,.17,0,0,0,0,[.95,1.05,.97]);h.put('cloth',sph(.028,10,8),S,0,.15,.165);for(const d of[-1,1]){h.put('gloss',sph(.021,10,8),'#1a100c',d*.06,.185,.143,0,0,0,[.9,1.2,.6]);h.put('cloth',sph(.035,10,8),'#e8776a',d*.095,.115,.122,0,0,0,[1,.7,.5]);h.put('cloth',sph(.03,8,6),S,d*.16,.165,0);h.put('fur',taper([[d*.03,.228,.148],[d*.06,.24,.143],[d*.092,.226,.128]],.009,5,6),HR)}
 h.put('gloss',new T.TorusGeometry(.05,.009,6,14,PI*.8).rotateZ(PI*1.1),'#8a2a20',0,.118,.149,.12,0,0,[1,.85,.7]);
 const scalp=()=>h.put('fur',fluff(new T.SphereGeometry(.178,22,14,0,PI*2,0,1.55),.012,8),HR,0,.185,-.018,-.32);
 if(!helm||cut===1)scalp();
 if(cut===0&&hat!==0)for(let j=0;j<7;j++)h.put('fur',sph(.04,8,6),HR,(j-3)*.042,.268-Math.abs(j-3)*.006,.125-Math.abs(j-3)*.012,.4,0,(j-3)*.1,[1.1,.7,.7]);
 if(cut===1)for(let j=0;j<9;j++){const a=(j/8-.5)*3.3+PI,x=Math.sin(a)*.155,z=Math.cos(a)*.15;h.put('fur',taper([[x,.2,z],[x*1.12,.03,z*1.12],[x*1.1+(j%2)*.015,-.14,z*1.02],[x*.98,-.24,z*1.05]],u=>.046*Math.sin(PI*(.22+u*.75))+.004,8,7),HR)}
 if(cut===2)for(const d of[-1,1])for(let j=0;j<6;j++)h.put('fur',sph(.036-j*.0022,9,7),HR,d*(.158+Math.sin(j)*.006),.07-j*.05,.055+(j%2)*.012,0,0,d*.35,[1,.85,1]);if(cut===2)for(const d of[-1,1])h.put('cloth',sph(.024,8,6),J2,d*.158,-.225,.06);
 if(cut>=3){const bc=cut===3?'#fffaf2':HR,ln=cut===3?.2:.085;for(let r=0;r<(cut===3?3:2);r++)for(let j=0;j<9;j++){const a=(j/8-.5)*2*(1.45-r*.15),x=Math.sin(a)*.15,z=Math.cos(a)*.15,y=.105-r*.035;if(Math.abs(a)<.3&&!r)continue;h.put('fur',taper([[x,y,z],[x*1.1,y-ln*.5,z*1.14],[x*.85,y-ln,z*1.08]],u=>.036*Math.sin(PI*(.2+u*.77))+.003,6,7),bc)}for(const d of[-1,1])h.put('fur',taper([[0,.128,.17],[d*.05,.122,.17],[d*.1,.1,.14]],u=>.021*Math.sin(PI*(.25+u*.72))+.002,6,7),bc)}
 if(helm){h.put('gloss',smooth(new T.SphereGeometry(.2,28,18,0,PI*2,0,1.72)),H,0,.195,-.02,-.2);h.put('gloss',tor(.196,.014,8,30),DK,0,.172,-.012,PI/2-.2);for(const d of[-1,1]){h.put('gloss',rbox(.05,.15,.12,.024,3),H,d*.178,.12,-.02);h.put('gloss',box(.03,.012,.1),DK,d*.05,.385,-.03,.1)}
  h.put('gloss',rbox(.27,.1,.07,.034,4),DK,0,.292,.142,-.42);h.put('gold',rbox(.236,.074,.05,.03,4),'#ffb03a',0,.3,.158,-.42)}
 if(hat===3)for(const d of[-1,1]){h.put('wood',taper([[d*.07,.37,-.02],[d*.13,.47,-.03],[d*.22,.55,-.01]],[.02,.01],7,7),'#b07a48');h.put('wood',taper([[d*.12,.45,-.03],[d*.11,.52,-.02],[d*.13,.57,0]],[.014,.007],5,6),'#b07a48');h.put('wood',taper([[d*.17,.51,-.02],[d*.24,.5,-.02],[d*.27,.52,0]],[.013,.006],5,6),'#b07a48')}
 if(hat===1){h.put('coat',fluff(new T.SphereGeometry(.2,24,16,0,PI*2,0,1.5),.006,12),H,0,.215,-.022,-.2,0,0,[1,1.1,1]);h.put('coat',fluff(tor(.185,.034,8,30),.008,12),J2,0,.215,-.012,PI/2-.2);h.put('fur',fluff(sph(.075,14,10),.02,9),J2,0,.47,-.07)}
 if(hat===2){h.put('coat',taper([[0,.22,-.02],[0,.36,-.04],[.04,.47,-.07],[.14,.52,-.08],[.23,.44,-.04]],u=>.19*Math.pow(1-Math.min(1,u),.75)+.02,18,18),'#b3101d');h.put('fur',fluff(tor(.18,.042,10,30),.014,8),'#fffaf2',0,.24,-.012,PI/2-.15);h.put('fur',fluff(sph(.058,12,10),.014,9),'#fffaf2',.245,.41,-.03)}
 if(hat===4||hat===3&&folk)h.put('coat',lat([[.172,-.035],[.19,-.035],[.192,.035],[.172,.035]],28),H,0,.235,-.012,-.2);
 h.done(hd);return{g,lean,turn,hip,LL,LR,tor:tor_,hd,AL,AR,board,size,i,feet}}
// a plank with an upturned nose and tail
function taperBoard(w,l,up){const n=26,p=[],ix=[];for(let i=0;i<=n;i++){const u=i/n*2-1,e=Math.pow(Math.abs(u),7),ww=w*Math.sqrt(Math.max(.02,1-Math.pow(Math.abs(u),9)))*(.86+.14*u*u),y=u>.62?up*Math.pow((u-.62)/.38,2):u<-.8?up*.4*Math.pow((-u-.8)/.2,2):0;for(const[a,b]of[[-1,.016],[1,.016],[1,-.008],[-1,-.008]])p.push(a*ww,y+b,u*l/2);if(i<n)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;ix.push(a,a+4,b,b,a+4,b+4)}}ix.push(0,1,2,0,2,3);const m=n*4;ix.push(m,m+2,m+1,m,m+3,m+2);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);const q=g.toNonIndexed();q.computeVertexNormals();return q}

/* pose. c crouch, l lean, s spread arms, y extra spin */
function pose(r,o){const{c=.3,l=0,tw=0,wave=0,arms=.5,back=.5,sit=0,spin=0,split=0,cheer=0,pitch=0,t=0}=o;const a=sit?1.45:.18+c*1.05,b=sit?1.35:.16+c*1.25,h=(.42*Math.cos(a)+.4*Math.cos(b-(sit?1.45:0)))+.17;r.lean.rotation.set(pitch,0,-l,'YXZ');r.g.children[0].position.y=0;r.turn.rotation.y=(r.board&&!sit?1.15:0)+tw;
 r.hip.position.set(0,sit?.5:h-.0,sit?0:.42*Math.sin(b)*.95-.42*Math.sin(a)*1.0-.02);for(const[g,d]of[[r.LL,-1],[r.LR,1]]){const wd=r.board&&!sit?d*.3:d*(.05+split*.55)+l*.12;g.a.rotation.set(-a,0,wd,'ZXY');g.kn.rotation.x=a+b-(sit?1.5:0);g.ft.rotation.set(-b+(sit?1.55:0),0,-wd*.9)}
 if(r.feet.children.length>1)r.feet.children.forEach((s,i)=>{const d=i?1:-1;s.position.set(d*(.15+split*.45),split*.12,0);s.rotation.set(split*-.1,d*split*.35,0)});
 r.tor.rotation.set(sit?.0:.1+c*.75,r.board?-.55*(1-wave):0,l*.35);r.hd.rotation.set(sit?-.05:-(.08+c*.6),(r.board&&!sit?-.6:0)*(1-wave*.6)+Math.sin(t*.8+r.i*2)*.1,-l*.3+Math.sin(t*1.3+r.i)*.03);
 for(const[g,d]of[[r.AL,-1],[r.AR,1]]){const w=(d>0)===(r.i%2===0)?wave:wave*cheer;g.s.rotation.set(mix(-arms*.9-.12,-.15,w),0,d*mix(.28+arms*.45+split*.8,2.5+Math.sin(t*6+r.i)*.12,w));g.el.rotation.set(mix(-.95*arms-.25,0,w),0,d*mix(-.12,.35+Math.sin(t*6.5+r.i*1.7)*.35,w));g.pole.rotation.set(mix(1.15*back+.3,.2,w),0,0)}}

/* ---- someone in the village: the same figure without skis. Everything that stands still becomes one body, so twenty people stay light ---- */
vil.folk=(c,i)=>{const r=skier(c,i,1),g=r.g,L={};r.board=false;pose(r,{c:-.1,arms:.12,t:0});g.position.set(0,0,0);g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),W=r.i%2?r.AR:r.AL,m4=new T.Matrix4(),n3=new T.Matrix3(),v=V();
 const pv=grp(0,0,0);r.tor.getWorldPosition(v).applyMatrix4(inv);pv.position.copy(v);pv.quaternion.copy(r.tor.getWorldQuaternion(new T.Quaternion()));pv.add(r.hd,W.s);
 r.lean.traverse(o=>{if(o.isMesh)(L[o.material.uuid]=L[o.material.uuid]||[]).push(o)});const bd=grp(0,0,0);let low=9;
 for(const a of Object.values(L)){const n=a.reduce((s,o)=>s+o.geometry.attributes.position.count,0),G=new T.BufferGeometry();for(const nm of['position','normal','op','color']){const q=new Float32Array(n*3);let k=0;for(const o of a){const e=o.geometry.attributes[nm];m4.multiplyMatrices(inv,o.matrixWorld);n3.getNormalMatrix(m4);for(let j=0;j<e.count;j++,k+=3){v.fromBufferAttribute(e,j);if(nm==='position'){v.applyMatrix4(m4);low=Math.min(low,v.y)}else if(nm==='normal')v.applyMatrix3(n3).normalize();v.toArray(q,k)}}G.setAttribute(nm,new T.BufferAttribute(q,3))}
  const m=new T.Mesh(G,a[0].material);m.castShadow=m.receiveShadow=true;bd.add(m);a.forEach(o=>o.geometry.dispose())}
 r.lean.removeFromParent();const up=grp(0,-low-.03,0,g);up.add(bd,pv);return{g,up,bd,hd:r.hd,arm:W,d:r.i%2?1:-1,size:r.size,i}};
vil.folkPose=(r,t,wave,hop,calm)=>{const q=calm?0:t,i=r.i;r.bd.scale.y=1+Math.sin(q*1.8+i)*.004;r.hd.rotation.set(-.08,Math.sin(q*.7+i*2)*.13,Math.sin(q*1.2+i)*.035);
 r.arm.s.rotation.set(mix(-.2,-.15,wave),0,r.d*mix(.33,2.45+Math.sin(q*6+i)*.12,wave));r.arm.el.rotation.set(mix(-.35,0,wave),0,r.d*mix(-.12,.35+Math.sin(q*6.5+i*1.7)*.35,wave));r.up.rotation.z=hop*Math.sin(q*8+i)*.05};

/* ---- build ---- */
let group,W,inside,skis,star,magic,signBox,snowA,snowB,spray,trailMesh,chair,snap=0;
function setSkiers(list){cfg=list;N=list.length;for(const r of riders){r.g.removeFromParent();r.g.traverse(o=>o.geometry&&o.geometry.dispose())}riders=list.map(skier);riders.forEach(r=>skis.add(r.g));plan()}
function build(list){vil.tools.begin(gy);N=list.length;group=new T.Group();W=grp(0,0,0,group);inside=grp(0,0,0,W);reseed(31);const b=B(),p=P();skis=grp(0,0,0,W);
 // hut, finish arch, lift stations, cross
 const fy=gy(0,FIN);house(b,-6.6,FIN-8,.42,{c:'#7a4526',w:5.4,d:4.4,h:2.3,rh:1.9,door:'#7d1420',roof:'#3b2418'});house(b,6.8,FIN-8.6,-.4,{c:'#8a5230',w:4.2,d:3.8,h:2.2,rh:1.8,door:'#1f5a4a',roof:'#4a2c20'});house(b,16.5,FIN+1,-1.2,{c:'#6b3a20',w:4,d:3.6,rh:1.8});house(b,-16.5,FIN+1.5,1.1,{c:'#9a5e34',w:4,d:3.6,rh:1.7});
 b.at(0,fy,FIN-1.5);for(const d of[-1,1]){b.put('wood',cyl(.13,.15,4.1,14),'#6b3f22',d*2.35,2,-.12);b.put('snow',sph(.19,12,8),'#fff',d*2.35,4.1,-.12,0,0,0,[1,.6,1]);b.put('stripe',box(.34,1.5,.34),'#c4122a',d*2.35,.7,-.12);b.put('snow',lat([[.6,-.05],[.4,.16],[0,.24]],18),'#fff',d*2.35,0,-.1)}
 signBox=grp(0,fy+2.55,FIN-1.5,W);snowman(b,-4.4,FIN-1.6,.35,1.15,'#c4122a');snowman(b,4.5,FIN-2.2,-.4,.9,'#1f5a8a');
 // skis stuck in the snow by the hut
 for(let i=0;i<7;i++){const x=-5.8-i*.42;b.at(x,gy(x,FIN-3.4)-.1,FIN-3.4+(i%2)*.15,.2,1);b.put('gloss',taperBoard(.055,1.8,.12),SK.colors[(i*5+1)%12][1],0,.85,0,-PI/2+.1,0,(i%2-.5)*.12)}
 // lift
 const st=(z,s)=>{const y=gy(LIFT,z);b.at(LIFT,y,z,0);b.put('stone',box(4.4,.7,5),'#7c8088',0,.2,0);for(const q of[-1,1])b.put('gloss',cyl(.28,.32,4.4,12),'#c9d2dc',0,2.2,q*1.3);b.put('gloss',rbox(3.9,1.5,6.2,.6,5),'#e9edf2',0,4.9,0);b.put('gloss',rbox(3.94,.36,6.24,.17,4),'#c4122a',0,4.7,0);b.put('snow',rbox(3.5,.35,5.8,.16,5,.25),'#fff',0,5.72,0);b.put('paint',box(2.4,2.3,2.4),'#7a4526',3.6,1.2,0);b.put('snow',rbox(2.8,.35,2.8,.16,4,.2),'#fff',3.6,2.5,0);vil.tools.window_(b,3.6,1.4,1.2,0,.9,.8)};st(49,1);st(-90,-1);
 for(const[z,h]of PY){const y=gy(LIFT,z);b.at(LIFT,y,z);b.put('gloss',cyl(.24,.38,h,14),'#b9c4cf',0,h/2,0);b.put('gloss',box(5.4,.26,.36),'#b9c4cf',0,h,0);for(const d of[-1,1])b.put('gloss',box(.22,.2,2),'#3a424c',d*2.4,h+.2,0);b.put('snow',lat([[1,-.1],[.6,.2],[.3,.42],[0,.42]],16),'#fff')}
 b.at();for(const d of[-1,1]){const c=[];for(let z=46;z>=-86;z-=4)c.push([LIFT+d*2.4,lz(z)+.32,z]);b.put('gloss',taper(c,.05,110,6),'#20262e')}
 const chairAt=(bb,occ)=>{bb.put('gloss',cyl(.045,.045,2.3,8),'#c9d2dc',0,-1.1,0);bb.put('gloss',box(3.5,.09,.09),'#c9d2dc',0,-2.2,-.32);bb.put('cloth',rbox(3.4,.13,.55,.05,3),'#1b1f28',0,-2.95,.05);bb.put('cloth',rbox(3.4,.62,.12,.05,3),'#1b1f28',0,-2.58,-.24,.12);for(const x of[-1.72,1.72])bb.put('gloss',taper([[x,-2.2,-.32],[x,-2.95,-.2],[x,-3.0,.3],[x,-2.6,.42]],.04,12,7),'#c9d2dc');bb.put('gloss',cyl(.035,.035,3.4,8),'#c9d2dc',0,-2.6,.44,0,0,PI/2)};
 for(let z=40;z>-84;z-=12){b.at(LIFT-2.4,lz(z)+.3,z,PI);if(Math.abs(z-chairZ(8.4))>9&&z>-20||z>10)chairAt(b)}for(let z=36;z>-84;z-=12){b.at(LIFT+2.4,lz(z)+.3,z,0);chairAt(b)}
 chair=grp(0,0,0,W);const cb=B();cb.at();chairAt(cb);cb.done(chair);
 // summit cross, with the height of the Fanningberghöhe
 const ty=gy(-3.6,TOP-3);b.at(-3.6,ty,TOP-3,.12);b.put('wood',box(.26,4.6,.26),'#7a4a2c',0,2.2,0);b.put('wood',box(2.3,.26,.26),'#7a4a2c',0,3.5,0);b.put('snow',rbox(2.34,.14,.3,.06,3,.3),'#fff',0,3.68,0);b.put('snow',rbox(.32,.16,.32,.07,3,.3),'#fff',0,4.54,0);for(let i=0;i<13;i++){const a=i*2.4,r=.2+rnd()*.6;b.put('stone',rbox(.4+rnd()*.3,.34,.4,.1,2),'#8b8f94',Math.sin(a)*r,.1+rnd()*.15,Math.cos(a)*r,0,a)}
 board(W,-3.6+.0,ty+2.35,TOP-3+.22,.12,1.75,.62,['Fanningberghöhe','2.115 m'],'#5b3520','#ffe2a0');
 // piste markers, gates and torches that light as the star passes
 const on=z=>GO-.3+(z-TOP)/(FIN-TOP)*(ST-GO)*.93;for(let z=TOP+6;z<FIN-8;z+=9)for(const d of[-1,1]){const x=px(z)+d*8.4,y=gy(x,z);b.at(x,y,z);b.put('gloss',cyl(.05,.05,1.9,8),d<0?'#c4122a':'#1c1f26',0,.9,0);b.put('gloss',cyl(.06,.06,.3,8),'#ff8a1a',0,1.75,0);const X=px(z+4.5)+d*7.4,Y=gy(X,z+4.5);b.at(X,Y,z+4.5);b.put('wood',cyl(.05,.035,1.15,8),'#5b3520',0,.55,0);bulb(V(X,Y+1.25,z+4.5),'#ff9a35',.5,1.3,on(z));glow.push([X,z+4.5,2,.4])}
 for(let i=0;i<9;i++){const z=-70+i*6;if(z>KICK-12)break;const x=px(z)+(i%2?4.9:-4.9),y=gy(x,z),c=i%2?'#c4122a':'#1f5fc4';b.at(x,y,z);for(const d of[-.4,.4])b.put('gloss',cyl(.03,.03,1.7,7),c,d,.8,0);b.put('cloth',box(.8,.55,.02),c,0,1.25,0)}
 for(const z of[KICK+3,KICK-2])for(const d of[-1,1]){const x=px(z)+d*6.7;b.at(x,gy(x,z),z,0);b.put('gloss',cyl(.04,.04,3.4,8),'#c9d2dc',0,1.7,0);b.put('cloth',box(.9,2.2,.02),z>KICK?'#c4122a':'#f2bd1d',d*-.48,2.1,0)}
 // strings of lights at the finish
 for(const[a,c]of[[[-6.5,3.6],[-2.35,4.1]],[[2.35,4.1],[6.9,3.5]]])for(let i=0;i<=16;i++){const u=i/16;bulb(V(mix(a[0],c[0],u),fy+mix(a[1],c[1],u)-Math.sin(u*PI)*.6,FIN-1.7-Math.abs(u-(a[0]<-3?1:0))*2.6),['#ff3a2a','#ffc04a','#3ad06a','#4a9cff','#ffc04a'][i%5],.11,1.5)}
 // trees, clear of piste, lift and camera
 plan();const cam=[],v=V();for(let t=4.8;t<END;t+=.1)cam.push(spline(KEYS,1,V(),t));const spots=[],far=[];for(let i=0;i<5200&&spots.length+far.length<330;i++){const x=(rnd()-.5)*220,z=TOP+6+rnd()*(FIN+45-TOP),r=Math.hypot(x,z),a=Math.abs(x-px(z)),h=3+rnd()*3.6;if(r>119||a<10.5+h*.3||Math.abs(x-LIFT)<5.2+h*.2||z>FIN-13&&Math.abs(x)<21||z<TOP+26&&rnd()<.75||cam.some(q=>Math.hypot(x-q.x,z-q.z)<3&&q.y<gy(x,z)+h+1.5)||spots.some(q=>Math.hypot(x-q[0],z-q[1])<2.1))continue;(a<34?spots:far).push([x,z,h])}
 const TF='#1c5236';plant(firGeo(76,13,TF,1.7),spots,W,true);plant(firGeo(44,10,TF,2.3),far,W,false);
 b.done(W);W.add(bulbPts());
 // snow
 const z=`{float d=abs(vOP.x-(sin(vOP.z*.052+.6)*5.*smoothstep(60.,34.,vOP.z)*smoothstep(-96.,-70.,vOP.z)));float s=smoothstep(9.2,8.2,d)*smoothstep(-96.,-86.,vOP.z)*smoothstep(72.,60.,vOP.z);diffuseColor.rgb*=1.-s*(.05+.10*smoothstep(-.2,.9,sin(vOP.x*17.)));diffuseColor.rgb*=1.-.10*(1.-s)*smoothstep(.4,.7,fbm(vOP*.35));}`;
 const gm=mat(p.snow,{roughness:.85,envMapIntensity:.3,vertexColors:true},{snow:1,e:'totalEmissiveRadiance+=vColor*.8;',z});
 {const n=190,ps=[],cs=[],ix=[],w=col('#ff9a3a');for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){let u=i/n*2-1,s=j/n*2-1;const x0=u*Math.sqrt(1-s*s/2),z0=s*Math.sqrt(1-u*u/2),x=x0*130,zz=z0*130;ps.push(x,gy(x,zz),zz);let g=0;for(const l of glow){const d=((x-l[0])**2+(zz-l[1])**2)/(l[2]*l[2]);if(d<6)g+=Math.exp(-d)*l[3]}cs.push(w.r*g,w.g*g,w.b*g);if(i<n&&j<n){const a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.setIndex(ix);g.computeVertexNormals();const m=mesh(g,gm,0,0,0,W);m.castShadow=false}
 // the kicker gets its own crisp mesh
 {const ps=[],ix=[],n=14;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const zz=KICK-9+9*j/n,x=px(zz)+(i/n*2-1)*4.7;ps.push(x,gy(x,Math.min(zz,KICK-.01))+.05,zz)}for(let i=0;i<=n;i++){const x=px(KICK)+(i/n*2-1)*4.7;ps.push(x,gy(x,KICK+.2)-.4,KICK+.05)}for(let j=0;j<=n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setIndex(ix);const q=g.toNonIndexed();q.computeVertexNormals();mesh(q,mat(p.snow,{roughness:.85,envMapIntensity:.3},{snow:1}),0,0,0,W)}
 // Tauern peaks all round, rock and snow, with the last sun on them
 {const n=300,m=26,ps=[],cs=[],ix=[],nz=(x,y)=>{let s=0,a=1,f=1;for(let o=0;o<5;o++){s+=a*(1-Math.abs(Math.sin(x*f+o*1.7)*Math.cos(y*f*1.1-o*2.3)+Math.sin((x+y)*f*.7+o))*.8);a*=.5;f*=2.07}return s};for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*PI*2,u=j/m,r=122+u*260,x=Math.sin(a)*r,zz=Math.cos(a)*r,q=Math.sin(PI*Math.min(1,u*1.25)*.62)*Math.pow(Math.max(0,nz(Math.sin(a)*4.2,Math.cos(a)*4.2+u*1.6)),1.2),front=.55+.45*ss(.5,-.6,Math.cos(a));const y=-6+q*50*front+(rnd()-.5)*3*u;ps.push(x,y,zz);cs.push(0,0,0);if(i<n&&j<m){const a=j*(n+1)+i;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setIndex(ix);const q=g.toNonIndexed();q.computeVertexNormals();
 const mm=mat('#59606e',{roughness:1,envMapIntensity:.2,side:T.DoubleSide},{c:'{float n=fbm(vOP*.09)*.5+fbm(vOP*.4)*.3;float s=smoothstep(.42,.62,abs(normalize(vWN).y)+n-.28);diffuseColor.rgb=mix(diffuseColor.rgb*(.6+n),uS*1.1,s);}',e:'{float k=smoothstep(14.,58.,vOP.y);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.34,.2)*k*.55*(.35+.65*max(0.,dot(normalize(vWN),normalize(vec3(-.8,.3,.5)))));}'});const o=mesh(q,mm,0,0,0,inside);o.castShadow=o.receiveShadow=false}
 inside.add(sky());
 // chimney smoke, star, snowfall, spray
 const sm=vil.tools.smokes;W.add(k.pts(sm.length*9,i=>{const s=sm[i%sm.length];return[s.x,s.y,s.z,1,((i/sm.length|0)+(i%7)*.13)/9]},'float a=fract(uT*.06+s);p+=vec3(sin(a*5.+s*9.)*.16+a*.7,a*2.3,a*.2);sz=.22+a*.85;al=.15*sin(a*3.14);','#c9cfdc',false));
 magic=makeMagic(group);star=magic.starG;const wind='float v=.7+s*.8;p.y-=uT*v;p.x+=sin(uT*.5+s*40.)*.5+uG*sin(s*70.+uT)*2.;p.z+=cos(uT*.4+s*30.)*.4;';
 snowA=k.pts(620,()=>[rnd()*50,rnd()*50,rnd()*50,.26+rnd()*.3,rnd()],wind+'p=mod(p,50.)-25.;p.y+=18.;p.x+=uG*sin(uT*7.+s*50.)*1.5;p.y+=uG*(sin(uT*5.+s*90.)*2.5+2.);al=(1.-smoothstep(27.,29.5,length(p-vec3(0.,18.4,0.))))*step(.2,p.y)*min(uS,1.);','#ffffff',false,1.1);group.add(snowA);
 snowB=k.pts(2300,()=>[rnd()*26,rnd()*26,rnd()*26,(rnd()<.14?.2+rnd()*.14:.085+rnd()*.085),rnd()],wind+'p=mod(p-cameraPosition,26.)-13.;al=smoothstep(13.,9.,length(p))*smoothstep(.4,1.6,length(p))*.85;p+=cameraPosition;','#ffffff',false,1.15);inside.add(snowB);
 {const n=520,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('q',new T.BufferAttribute(new Float32Array(n*2),2));spray=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,c:{value:col(p.snow).multiplyScalar(1.05)}},vertexShader:'attribute vec2 q;uniform float uPx;varying float A;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(q.x*uPx/-m.z,1.,120.);A=q.y;}',fragmentShader:'uniform vec3 c;varying float A;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c,A*smoothstep(1.,.1,r));}'}));spray.frustumCulled=false;spray.renderOrder=6;spray.r=[...Array(n)].map(()=>[Math.random(),Math.random()-.5,Math.random(),Math.random()-.5,Math.random()]);inside.add(spray)}
 riders=[];setSkiers(list);vil.tools.end();return group}
// evening light: deep blue overhead, rose and gold along the ridges
function sky(){const p=P(),m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{...U,a:{value:col(p.bg2).lerp(col('#1d3f8a'),.55)},b:{value:col('#f2a27c')},g:{value:col(p.bg)}},vertexShader:'varying vec3 d;void main(){vec3 v=vec3((position.x+projectionMatrix[2][0])/projectionMatrix[0][0],(position.y+projectionMatrix[2][1])/projectionMatrix[1][1],-1.);d=v*mat3(viewMatrix);gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 a,b,g;uniform float uT;${NOISE}void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(b,vec3(.62,.30,.42),smoothstep(-.02,.16,y));c=mix(c,a,smoothstep(.08,.42,y));c=mix(c,mix(a,g,.6),smoothstep(.4,1.,y));vec2 q=n.xz/(abs(y)+.12);float f=fbm(vec3(q*1.1+uT*.008,1.))*.6+fbm(vec3(q*3.,4.))*.35;c=mix(c,mix(vec3(1.,.52,.38),vec3(.95,.74,.68),f),smoothstep(.46,.72,f)*smoothstep(.0,.14,y)*smoothstep(.75,.3,y)*.75);
 vec3 s=n*58.,i=floor(s);float r=h3(i);c+=step(.965,r)*smoothstep(.3,.0,length(fract(s)-.5))*(.5+.5*sin(uT*(1.+r)+r*900.))*smoothstep(.3,.6,y);vec3 M=normalize(vec3(.30,.44,-1.));float t=length(n-M);c+=vec3(1.,.95,.86)*(smoothstep(.05,.046,t)*(.7+.4*fbm((n-M)*32.+3.))+.12*exp(-t*7.));gl_FragColor=vec4(c*.92,1.);}`}));m.frustumCulled=false;m.renderOrder=-10;return m}
// a painted wooden board
function board(p,x,y,z,ry,w,h,txt,bg,fg){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const q=c.getContext('2d'),H=c.height;q.fillStyle=bg;q.fillRect(0,0,1024,H);reseed(5);for(let i=0;i<240;i++){q.strokeStyle=rnd()<.5?'rgba(0,0,0,.16)':'rgba(255,210,150,.10)';q.lineWidth=1+rnd()*4;const Y=rnd()*H;q.beginPath();q.moveTo(0,Y);q.bezierCurveTo(340,Y+rnd()*16-8,680,Y+rnd()*16-8,1024,Y);q.stroke()}q.strokeStyle=fg;q.lineWidth=10;q.strokeRect(24,24,976,H-48);q.fillStyle=fg;q.textAlign='center';q.textBaseline='middle';const n=txt.length;txt.forEach((s,i)=>{let f=(H-90)/n*.86;do{q.font=`400 ${f}px "Titan One",Nunito,system-ui,sans-serif`;f-=4}while(q.measureText(s).width>900&&f>20);q.fillText(s,512,H/2+(i-(n-1)/2)*(H-80)/n)});
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;const g=grp(x,y,z,p);g.rotation.y=ry;const o=mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.8}),0,0,.045,g);o.castShadow=false;mesh(new T.BoxGeometry(w+.06,h+.06,.08),new T.MeshStandardMaterial({color:col(bg)}),0,0,0,g);const s=mesh(new T.CapsuleGeometry(.055,w-.05,6,14),snowMat(),0,h/2+.05,0,g);s.rotation.z=PI/2;return g}
let place_=null;function setPlace(name){if(place_){k.drop(place_);place_=null}const n=(name||'').trim();if(!n)return;const z=FIN-1.5;place_=grp(0,gy(0,z)+4.28,z,W);board(place_,0,0,.06,0,2.9,.6,[n],'#1f4f86','#ffffff');for(const d of[-1,1])mesh(cyl(.05,.05,1.5,10),mat('#6b3f22'),d*1.2,-.6,-.08,place_)}

/* ---- every frame ---- */
const starAt=(t,o)=>{if(t<4.6&&!inn_)return spline(starIn,1,o,t);return spline(STAR,1,o,Math.max(STAR[0][0],t))};let inn_=false,hopT=-9;
const a_=V(),b_=V(),c_=V();
function update(J,t,dt,calm,inn){inn_=inn;W.scale.setScalar(inn?1:MINI);W.position.y=inn?0:-.6;W.updateMatrixWorld();magic.update(J,t,calm,starAt,inn?4.6:T1-2.6,[25,25.8],25.5);
 const q=calm?0:t,e=ss(ST-.2,ST+.9,J);chair.visible=true;{const z=chairZ(cl(J,4,10));chair.position.set(LIFT-2.4,lz(z)+.3,z);chair.rotation.set(calm?0:Math.sin(q*1.4)*.03,PI,calm?0:Math.sin(q*1.1)*.02)}
 riders.forEach((r,i)=>{const g=r.g;if(J<10.05){const x=(i-(N-1)/2)*.82,sc=r.size*1.16;chair.updateMatrix();a_.set(x,-2.9-.5*sc+.1,.12).applyMatrix4(chair.matrix);g.position.copy(a_);g.rotation.set(0,PI,0);const cam=ss(7,8.4,J);pose(r,{sit:1,arms:.55,back:.1,wave:i%2===(J>8.7?1:0)?cam*.9:0,t:q});r.hd.rotation.y=.75*cam;return}
  place(i,J,a_);place(i,J+.06,b_);place(i,J-.06,c_);const vx=(b_.x-c_.x)/.12,vz=(b_.z-c_.z)/.12,sp=Math.hypot(vx,vz),ax=(b_.x+c_.x-2*a_.x)/.0036,dy=(b_.y-c_.y)/.12,air=a_.z>KICK+.2&&a_.z<KICK+24&&a_.y>gy(a_.x,a_.z)+.06,u=airT(a_.z),lean=cl(ax*.03,-.62,.62)*(1-e),sl=sp>1?Math.atan2(-dy,sp):0;g.position.copy(a_);g.position.y+=.02;const stop=ss(ST-1.3,ST-.5,J)*(1-ss(ST-.1,ST+.7,J));
  let spin=0,c=.35,split=0,arms=.7,back=.8;if(air){const w=Math.sin(u*PI);if(i%3===0)split=w;else if(i%3===1)spin=ss(.06,.92,u)*PI*2;else c=.35+w*.75;arms=.7+w*.4;back=.8}else c=.42+.18*Math.sin(J*5+i)*(1-e)+Math.abs(lean)*.5;
  const h=calm?0:Math.max(0,Math.sin(q*4+i*1.3))*Math.exp(-(t-hopT)*.8)*(t>hopT?.5:0),st0=J<GO+.1+i*.22;g.position.y+=e*h;
  g.rotation.set(0,Math.atan2(vx,Math.max(.6,vz))*(1-e)*ss(.5,5,sp)+spin+stop*1.25*(i%2?-1:1)+e*(r.board?-.9:0)+e*(-(i-(N-1)/2)*.1),0);
  pose(r,{c:st0?.2+.15*Math.sin(q*2+i):mix(c,.04,e),l:lean+stop*.4*(i%2?1:-1)*0,arms:mix(arms,.32,e),back:mix(back,.0,e),wave:Math.max(e,st0?ss(10.2,10.6,J)*(1-ss(11.2,11.6,J)):0),cheer:t-hopT<2.6&&t>hopT?1:0,split,pitch:(air?sl*.5:sl)*(1-e),t:q})});
 {const A=spray.geometry.attributes.position,Q=spray.geometry.attributes.q,n=spray.r.length;spray.r.forEach((r,i)=>{const life=.55+r[4]*.6,age=((t+r[0]*life)%life+life)%life,bt=J-age,w=i%N;if(bt<GO+.4||bt>ST+.2){Q.setXY(i,0,0);return}place(w,bt,a_);place(w,bt+.05,b_);const sp=a_.distanceTo(b_)/.05,gr=gy(a_.x,a_.z);if(sp<1.5||a_.y>gr+.12){Q.setXY(i,0,0);return}const hard=ss(ST-1.5,ST-.6,bt),k=.4+hard*1.5+Math.abs(b_.x-a_.x)*.9;A.setXYZ(i,a_.x+r[1]*(1.1+age*3*k),gr+.05+r[2]*k*2.1*age-age*age*1.6+.1,a_.z-.5+r[3]*.7+hard*age*5+age*sp*.12);const f=1-age/life;Q.setXY(i,(.14+r[4]*.34)*(1+age*1.6),f*.5*cl(sp/9))});A.needsUpdate=Q.needsUpdate=true}}
const tk=()=>{let t=GO;while(run(t)<KICK)t+=.01;return t};return{tk,build,update,setSkiers,setPlace,head:(i,o)=>riders[i]?riders[i].hd.localToWorld(o.set(0,.5,0)):null,T1,END,E:V(0,14,25),SANTA:[0,FIN],gy,ski:1,mini:MINI,lookUp:LOOK,fogN:70,fogF:560,
 pos:(t,o)=>spline(KEYS,1,o,t),look:(t,o)=>spline(KEYS,4,o,t),focus:(t,o)=>t<10?o.set(LIFT-2.4,lz(chairZ(t))-2,chairZ(t)):foc(Math.min(t,ST),o),cheer(t){hopT=t;magic.cheer(t)},
 get group(){return group},get inside(){return inside},get sign(){return signBox},get snowA(){return snowA},get star(){return star}}};
