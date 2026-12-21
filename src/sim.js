/* ===== sahne, dünya, oyun mantığı ===== */
const cv=$('cv');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x2a2630,24,48);scene.background=new THREE.Color(0x1a1820);
let VIEW=5;const cam=new THREE.OrthographicCamera(-10,10,10,-10,.1,200);const CAMOFF=new THREE.Vector3(14,17,14);
const camT=new THREE.Vector3(CC.x,0,CC.z);cam.position.copy(camT).add(CAMOFF);cam.lookAt(camT);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);const a=w/h;cam.left=-VIEW*a;cam.right=VIEW*a;cam.top=VIEW;cam.bottom=-VIEW;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const hemi=new THREE.HemisphereLight(0x8a8070,0x2a2420,1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffd0a0,1.4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=-13;sc.right=13;sc.top=13;sc.bottom=-13;sc.near=1;sc.far=60;sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;scene.add(sun);scene.add(sun.target);
const PL=[];for(let i=0;i<6;i++){const l=new THREE.PointLight(0xff8a30,0,8,1.4);scene.add(l);PL.push(l)}

/* parçacıklar */
const PN=700,pPos=new Float32Array(PN*3),pCol=new Float32Array(PN*3),pV=new Float32Array(PN*3),pL=new Float32Array(PN);
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
const pMat=new THREE.PointsMaterial({size:6*Math.min(devicePixelRatio||1,2),sizeAttenuation:false,vertexColors:true,map:GLOWT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
const pts=new THREE.Points(pGeo,pMat);pts.frustumCulled=false;scene.add(pts);let pI=0;for(let i=0;i<PN;i++)pPos[i*3+1]=-99;
const _c=new THREE.Color();
function burst(x,y,z,col,n=8,sp=2.5,life=.6,up=1.5){_c.set(col);for(let k=0;k<n;k++){const i=pI;pI=(pI+1)%PN;pPos[i*3]=x;pPos[i*3+1]=y;pPos[i*3+2]=z;const a=Math.random()*6.28,s=Math.random()*sp;pV[i*3]=Math.cos(a)*s;pV[i*3+1]=Math.random()*up+up*.3;pV[i*3+2]=Math.sin(a)*s;pL[i]=life*(.6+Math.random()*.6);pCol[i*3]=_c.r;pCol[i*3+1]=_c.g;pCol[i*3+2]=_c.b}}
function partUpd(dt){for(let i=0;i<PN;i++){if(pL[i]<=0)continue;pL[i]-=dt;if(pL[i]<=0){pPos[i*3+1]=-99;continue}pPos[i*3]+=pV[i*3]*dt;pPos[i*3+1]+=pV[i*3+1]*dt;pPos[i*3+2]+=pV[i*3+2]*dt;pV[i*3+1]-=5*dt;if(pPos[i*3+1]<.02){pPos[i*3+1]=.02;pV[i*3+1]=0;pV[i*3]*=.75;pV[i*3+2]*=.75}const f=.93;pCol[i*3]*=f;pCol[i*3+1]*=f;pCol[i*3+2]*=f}pGeo.attributes.position.needsUpdate=true;pGeo.attributes.color.needsUpdate=true}
/* kemik parçaları (katı, düşen) */
const CHIPG=new THREE.BoxGeometry(.06,.025,.025),CHIPM=new THREE.MeshLambertMaterial({color:0xe8e0c8}),CHIPS=[];
function chips(x,y,z,n=5,col){for(let i=0;i<n;i++){const m=new THREE.Mesh(CHIPG,col?new THREE.MeshLambertMaterial({color:col}):CHIPM);m.position.set(x,y,z);m.rotation.set(Math.random()*6,Math.random()*6,0);scene.add(m);const a=Math.random()*6.28,s=rnd(1.5,3.5);CHIPS.push({m,vx:Math.cos(a)*s,vy:rnd(2,4),vz:Math.sin(a)*s,t:rnd(.8,1.4)})}}
function chipUpd(dt){for(let i=CHIPS.length-1;i>=0;i--){const c=CHIPS[i];c.t-=dt;c.vy-=12*dt;c.m.position.x+=c.vx*dt;c.m.position.y+=c.vy*dt;c.m.position.z+=c.vz*dt;c.m.rotation.x+=dt*12;if(c.m.position.y<.02){c.m.position.y=.02;c.vy*=-.3;c.vx*=.5;c.vz*=.5}if(c.t<=0){scene.remove(c.m);CHIPS.splice(i,1)}}}

/* halka, çizgi, kılıç izi */
const RINGG=new THREE.RingGeometry(.85,1,40);RINGG.rotateX(-Math.PI/2);
const FX=[];
function ring(x,z,r,col,t=.5,y=.06){const m=new THREE.Mesh(RINGG,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set(x,y,z);m.scale.setScalar(.2);scene.add(m);FX.push({m,t,T:t,r,kind:'ring'})}
function bolt(pts,col=0xc0a0ff,t=.22){const g=new THREE.BufferGeometry().setFromPoints(pts);const m=new THREE.Line(g,new THREE.LineBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending}));scene.add(m);FX.push({m,t,T:t,kind:'line'})}
function zig(a,b){const p=[a.clone()];for(let i=1;i<6;i++){const v=a.clone().lerp(b,i/6);v.x+=rnd(-.25,.25);v.y+=rnd(-.15,.25);v.z+=rnd(-.25,.25);p.push(v)}p.push(b.clone());return p}
const SLASHT=(()=>{const c=document.createElement('canvas');c.width=128;c.height=16;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,128,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.7,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,1)');g.fillStyle=gr;g.fillRect(0,0,128,16);const v=g.createLinearGradient(0,0,0,16);return new THREE.CanvasTexture(c)})();
function slash(x,z,face,arc,r,tilt,col=0xdde8ff,t=.2){const g=new THREE.RingGeometry(r*.45,r,24,1,-arc/2,arc);const uv=g.attributes.uv,pa=g.attributes.position;for(let i=0;i<pa.count;i++){const a=Math.atan2(pa.getY(i),pa.getX(i));uv.setXY(i,(a+arc/2)/arc,.5)}
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:SLASHT,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 const p=new THREE.Group();p.add(m);m.rotation.x=-Math.PI/2;m.rotation.z=-Math.PI/2;p.rotation.order='YXZ';p.rotation.y=face;p.rotation.z=tilt;p.position.set(x,.75,z);scene.add(p);FX.push({m:p,mat:m.material,geo:g,t,T:t,kind:'slash'})}
function fxUpd(dt){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t-=dt;const k=1-f.t/f.T;if(f.kind==='ring'){f.m.scale.setScalar(.2+k*f.r);f.m.material.opacity=.9*(1-k)}else if(f.kind==='line')f.m.material.opacity=1-k;else if(f.kind==='slash'){f.mat.opacity=1-k*k;f.m.scale.setScalar(1+k*.15)}
 if(f.t<=0){scene.remove(f.m);if(f.kind==='slash'){f.mat.dispose();f.geo.dispose()}else{f.m.material.dispose();if(f.kind!=='ring')f.m.geometry.dispose()}FX.splice(i,1)}}}

/* can çubukları */
const BARG=new THREE.PlaneGeometry(1,.08),BARM={bg:new THREE.MeshBasicMaterial({color:0x100808,depthTest:false,transparent:true,opacity:.8}),r:new THREE.MeshBasicMaterial({color:0xd83030,depthTest:false}),g:new THREE.MeshBasicMaterial({color:0x60c050,depthTest:false}),y:new THREE.MeshBasicMaterial({color:0xe0b040,depthTest:false})};
function mkBar(w,col){const g=new THREE.Group(),b=new THREE.Mesh(BARG,BARM.bg),f=new THREE.Mesh(BARG,BARM[col]);b.scale.x=w;f.scale.x=w;f.position.z=.001;b.renderOrder=f.renderOrder=10;g.add(b,f);g.userData={f,w};g.quaternion.copy(cam.quaternion);g.visible=false;scene.add(g);return g}
function setBar(g,x,y,z,r){g.position.set(x,y,z);const f=g.userData.f,w=g.userData.w;f.scale.x=Math.max(.001,w*r);f.position.x=-(w-w*r)/2;g.visible=true}

/* ---------- dünya ---------- */
const block=new Uint8Array(GW*GH);
const D=new Float32Array(GW*GH);
let worldMeshes=[],castleObj=null;
const idx=(x,z)=>z*GW+x,inB=(x,z)=>x>=0&&z>=0&&x<GW&&z<GH;
const groundTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#d0d0d0';g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){const v=170+Math.random()*70|0;g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random()*3)}
 for(let i=0;i<900;i++){const x=Math.random()*256,y=Math.random()*256,v=150+Math.random()*60|0;g.strokeStyle=`rgba(${v},${v+10},${v-20},.5)`;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-2,2),y-rnd(3,7));g.stroke()}
 for(let i=0;i<40;i++){const v=120+Math.random()*40|0;g.fillStyle=`rgba(${v},${v},${v},.25)`;g.beginPath();g.ellipse(Math.random()*256,Math.random()*256,rnd(4,14),rnd(3,9),Math.random()*3,0,7);g.fill()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(26,26);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})();
function genWorld(){for(const m of worldMeshes)scene.remove(m);worldMeshes=[];block.fill(0);
 for(let x=31;x<=33;x++)for(let z=31;z<=33;z++)block[idx(x,z)]=2;
 const far=(x,z)=>d2(x+.5,z+.5,CC.x,CC.z);
 for(let i=0;i<46;i++){let cx=ri(2,GW-3),cz=ri(2,GH-3);if(far(cx,cz)<9){i--;continue}const n=ri(4,14);for(let k=0;k<n;k++){const x=clamp(cx+ri(-3,3),1,GW-2),z=clamp(cz+ri(-3,3),1,GH-2);if(far(x,z)>7.5)block[idx(x,z)]=1}}
 for(let i=0;i<70;i++){const x=ri(1,GW-2),z=ri(1,GH-2);if(far(x,z)>6.5)block[idx(x,z)]=1}
 const seen=new Uint8Array(GW*GH),q=[idx(32,30)];seen[q[0]]=1;while(q.length){const u=q.pop(),x=u%GW,z=(u/GW)|0;for(const [dx,dz] of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Z=z+dz;if(!inB(X,Z))continue;const v=idx(X,Z);if(seen[v]||block[v]===1)continue;seen[v]=1;q.push(v)}}
 for(let i=0;i<GW*GH;i++)if(!seen[i]&&block[i]===0)block[i]=1;
 const S=GW+30,seg=94,gg=new THREE.PlaneGeometry(S,S,seg,seg);gg.rotateX(-Math.PI/2);gg.translate(GW/2,0,GH/2);const pa=gg.attributes.position,col=new Float32Array(pa.count*3);
 const cA=new THREE.Color(0x46523a),cB=new THREE.Color(0x5a4a3a),cC=new THREE.Color(0x4a4a50),cD=new THREE.Color(0x6a5a48),tmp=new THREE.Color();
 const nz=(x,z)=>Math.sin(x*.21+Math.sin(z*.13)*2)*.5+Math.sin(z*.27+x*.07)*.5+Math.sin((x+z)*.6)*.25;
 for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),n=nz(x,z);tmp.copy(cA).lerp(cB,clamp(n*.5+.5,0,1));if(Math.sin(x*.09-z*.11)>.6)tmp.lerp(cC,.5);const dc=d2(x,z,CC.x,CC.z);if(dc<6)tmp.lerp(cD,clamp((6-dc)/3,0,.8));const out=Math.max(0,-x,-z,x-GW,z-GH);if(out>0){tmp.multiplyScalar(Math.max(.25,1-out*.08));pa.setY(i,out>2?-Math.min(2,(out-2)*.25):0)}tmp.multiplyScalar(.9+Math.random()*.12);col[i*3]=tmp.r;col[i*3+1]=tmp.g;col[i*3+2]=tmp.b}
 gg.setAttribute('color',new THREE.BufferAttribute(col,3));gg.computeVertexNormals();const ground=new THREE.Mesh(gg,new THREE.MeshLambertMaterial({vertexColors:true,map:groundTex}));ground.receiveShadow=true;scene.add(ground);worldMeshes.push(ground);
 const spots=[];for(let z=0;z<GH;z++)for(let x=0;x<GW;x++)if(block[idx(x,z)]===1)spots.push([x,z]);
 const kinds=[[deadTreeGeo(),[]],[pineGeo(),[]],[rockGeo(),[]],[graveGeo(),[]]];const deco=[];
 for(const [x,z] of spots){const r=Math.random();if(r<.05&&far(x,z)<20)deco.push([x,z]);else kinds[r<.4?0:r<.72?1:r<.9?2:3][1].push([x,z])}
 const dm=new THREE.Object3D();
 for(const [g,list] of kinds){if(!list.length)continue;const im=new THREE.InstancedMesh(g,MAT,list.length);list.forEach(([x,z],i)=>{dm.position.set(x+.5+rnd(-.15,.15),0,z+.5+rnd(-.15,.15));dm.rotation.set(0,Math.random()*6.28,0);dm.scale.setScalar(rnd(.85,1.3));dm.updateMatrix();im.setMatrixAt(i,dm.matrix)});im.castShadow=true;im.receiveShadow=true;scene.add(im);worldMeshes.push(im)}
 for(const [x,z] of deco){const n=pick(['d_rubble_half','d_sword_shield_broken']),s={d_rubble_half:.22,d_barrel_large:.3,d_crates_stacked:.32,d_sword_shield_broken:.4}[n];const o=prop(n,s,x+.5,n==='d_sword_shield_broken'?.25:0,z+.5,Math.random()*6);scene.add(o);worldMeshes.push(o)}
 const tufts=[];for(let i=0;i<600;i++){const x=rnd(0,GW),z=rnd(0,GH);if(d2(x,z,CC.x,CC.z)>3)tufts.push([x,z])}
 const tg=merge([P(Co(.05,.25,3),0x4a5a34,0,.12,0),P(Co(.04,.2,3),0x40502e,.06,.1,.03,0,0,.3),P(Co(.04,.18,3),0x384628,-.05,.09,-.02,0,0,-.3)]);const ti=new THREE.InstancedMesh(tg,MAT,tufts.length);tufts.forEach(([x,z],i)=>{dm.position.set(x,0,z);dm.rotation.set(0,Math.random()*6,0);dm.scale.setScalar(rnd(.7,1.4));dm.updateMatrix();ti.setMatrixAt(i,dm.matrix)});scene.add(ti);worldMeshes.push(ti);
 castleObj=castleVis();castleObj.position.set(CC.x,0,CC.z);scene.add(castleObj);worldMeshes.push(castleObj);
 buildMini()}

/* ---------- akış alanı ---------- */
function bCost(b){return b?(b.t==='wall'?3+b.hp/45:4+b.hp/40):0}
function flow(){D.fill(1e9);const H=[];const push=(i,d)=>{H.push([d,i]);let k=H.length-1;while(k>0){const p=(k-1)>>1;if(H[p][0]<=H[k][0])break;[H[p],H[k]]=[H[k],H[p]];k=p}};const pop=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let k=0;for(;;){const a=2*k+1,b=a+1;let m=k;if(a<H.length&&H[a][0]<H[m][0])m=a;if(b<H.length&&H[b][0]<H[m][0])m=b;if(m===k)break;[H[m],H[k]]=[H[k],H[m]];k=m}}return t};
 for(let x=31;x<=33;x++)for(let z=31;z<=33;z++){D[idx(x,z)]=0;push(idx(x,z),0)}
 while(H.length){const [d,u]=pop();if(d>D[u])continue;const ux=u%GW,uz=(u/GW)|0,bc=block[u]===2?0:bCost(G.grid[u]);
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const X=ux+dx,Z=uz+dz;if(!inB(X,Z))continue;const v=idx(X,Z);if(block[v]===1)continue;if(dx&&dz){const a=idx(ux+dx,uz),b=idx(ux,uz+dz);if(block[a]===1||block[b]===1||G.grid[a]||G.grid[b])continue}
   const nd=d+(dx&&dz?1.414:1)+bc;if(nd<D[v]){D[v]=nd;push(v,nd)}}}
 G.dirty=false}

/* ---------- durum ---------- */
let G=null;
const META=(()=>{try{return JSON.parse(localStorage.getItem('sk4-meta'))||{}}catch(e){return{}}})();
META.best=META.best||0;META.runs=META.runs||0;META.tut=META.tut||0;
const saveMeta=()=>{try{localStorage.setItem('sk4-meta',JSON.stringify(META))}catch(e){}};
let freeze=0,shakeA=0;
function hitstop(t){freeze=Math.max(freeze,t)}
function shake(a){shakeA=Math.min(.35,Math.max(shakeA,a))}

function newGame(){if(G)cleanup();genWorld();
 G={night:1,phase:'day',t:40,nt:0,gold:180,castle:{hp:1500,mx:1500,cd:0},kills:0,bosses:0,speed:1,paused:false,over:false,
  bn:{archer:1,wall:1,tax:0,mine:1,hdmg:1,hspd:1,trng:1,tdmg:1,cost:1,build:1,loot:1,thorns:0,vamp:0,crate:1,resp:1,crit:0,harm:1,spin:1,spind:1,kb:1,hhp:0},
  unl:{wall:1,archer:1,mine:1,brazier:1},blds:[],grid:new Array(GW*GH).fill(null),en:[],proj:[],timed:[],queue:[],plan:null,portals:[],dirty:true,dark:0,took:[],auto:true,hero:null};
 G.hero=makeHero();G.props=[];G.coins=[];G.camps=[];flow();makeCamps();spawnProps(30);planNight();msg('Gündüz. Kaleyi hazırla, gece ölüler kalkacak.',4)}
function cleanup(){for(const c of G.camps||[])scene.remove(c.vis);for(const p of G.props||[]){scene.remove(p.vis);block[idx(p.x,p.z)]=0}for(const c of G.coins||[])scene.remove(c.m);for(const e of G.en){scene.remove(e.hold);scene.remove(e.bar)}scene.remove(G.hero.hold);scene.remove(G.hero.ring);for(const b of G.blds){scene.remove(b.vis);if(b.scaf)scene.remove(b.scaf);scene.remove(b.bar)}for(const p of G.proj)scene.remove(p.m);for(const p of G.portals)scene.remove(p);for(const f of FX)scene.remove(f.m);FX.length=0;if(ghost)scene.remove(ghost),ghost=null}

/* ---------- şövalye ---------- */
const RINGP=new THREE.Mesh(new THREE.RingGeometry(.36,.44,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xe0b050,transparent:true,opacity:.7,depthWrite:false}));
function makeHero(){const c=makeChar('knight',HERO.s,CLIPS.k);const h={...c,jy:0,x:CC.x,z:CC.z+2.6,face:0,hp:HERO.hp,mx:HERO.hp,lvl:1,xp:0,st:'idle',t:0,ci:0,ct:0,queued:false,dodgeCd:0,abcd:2,inv:0,dead:false,rt:0,flash:0,building:null,spinT:0,spinTick:0,vx:0,vz:0};
 scene.add(c.hold);h.ring=RINGP.clone();scene.add(h.ring);c.an.play('Idle');return h}
const hDmg=()=>{const h=G.hero;return HERO.dmg*(1+.1*(h.lvl-1))*G.bn.hdmg*(nearBrazier(h.x,h.z)?1.2:1)};
function nearBrazier(x,z){for(const b of G.blds)if(b.t==='brazier'&&b.done&&d2(x,z,b.x+.5,b.z+.5)<BT.brazier.lr*(1+.2*(b.lv-1)))return true;return false}
function softTarget(h,r){let best=null,bs=1e9;for(const e of G.en){if(e.dead||e.rise>0)continue;const d=d2(h.x,h.z,e.x,e.z);if(d>r)continue;const a=Math.abs(angD(Math.atan2(e.x-h.x,e.z-h.z),h.face));const s=d+a*1.2;if(s<bs){bs=s;best=e}}return best}
function startAttack(h){const C=COMBO[h.ci];if(inp.aim){h.face=Math.atan2(inp.aim.x-h.x,inp.aim.z-h.z);inp.aim=null}const tg=softTarget(h,2.6);if(tg)h.face=Math.atan2(tg.x-h.x,tg.z-h.z);h.st='attack';h.t=0;h.hitDone=false;h.queued=false;h.dur=h.an.dur(C.a)/(C.ts*G.bn.hspd);h.an.play(C.a,{once:true,fade:.06,ts:C.ts*G.bn.hspd,restart:true});sfx('swish',.8)}
function heroHit(h){const C=COMBO[h.ci];let n=0,kill=0,crit=false;slash(h.x,h.z,h.face,C.arc,C.rng+.1,C.tilt,h.ci===2?0xffe0b0:0xdde8ff,.2);
 for(const e of G.en){if(e.dead||e.rise>0)continue;const d=d2(h.x,h.z,e.x,e.z);if(d>C.rng+e.r)continue;const a=Math.abs(angD(Math.atan2(e.x-h.x,e.z-h.z),h.face));if(a>C.arc/2&&d>e.r+.3)continue;
  const cr=Math.random()<G.bn.crit;crit=crit||cr;const dmg=hDmg()*C.m*(cr?2:1);const was=e.hp;hitE(e,dmg,{kx:Math.sin(h.face),kz:Math.cos(h.face),kb:C.kb*G.bn.kb,crit:cr,hero:1});n++;if(e.hp<=0&&was>0)kill++}
 const np=hitPropsArc(h.x,h.z,h.face,C.rng+.25,C.arc);if(np&&!n){hitstop(.045);shake(.05);sfx('hitw',1)}
 if(n){hitstop(Math.min(.11,.05+.012*n+(h.ci===2?.02:0)+(kill?.015:0)));shake(.05+.03*h.ci+(kill?.04:0)+(crit?.04:0));sfx('hit',1,h.ci);if(crit)sfx('crit')}
 moveHero(h,Math.sin(h.face),Math.cos(h.face),.12,1)}
function heroUpd(h,dt){if(!h.dead&&!(h.st==='jump'&&h.jy>0))collideHero(h);h.dodgeCd-=dt;h.abcd-=dt;h.inv-=dt;if(h.flash>0)h.flash-=dt;
 if(h.dead){h.rt-=dt;if(h.rt<=0){h.dead=false;h.hp=h.mx;h.x=CC.x;h.z=CC.z+2.4;h.hold.visible=true;h.ring.visible=true;h.st='idle';h.an.play('Cheer',{once:true});h.t=-1;ring(h.x,h.z,1.4,0xffd060,.6)}return}
 const spd=HERO.spd*G.bn.hspd,mv=Math.hypot(inp.x,inp.z)>.1;
 if(inp.dodge){inp.dodge=false;if(h.dodgeCd<=0&&h.st!=='spin'){h.st='dodge';h.t=0;h.dodgeCd=.9;h.inv=.38;if(mv)h.face=Math.atan2(inp.x,inp.z);h.an.play('Dodge_Forward',{once:true,fade:.05,ts:1.1,restart:true});sfx('swish',.6);burst(h.x,.1,h.z,0x8a7a6a,6,1.5,.4,.5)}}
 if(inp.jump){inp.jump=false;if(h.st==='idle'||h.st==='run'||h.st==='build'){h.st='jump';h.t=0;h.jd=h.an.dur('Jump_Full_Short')/1.7;if(mv)h.face=Math.atan2(inp.x,inp.z);h.an.play('Jump_Full_Short',{once:true,fade:.05,ts:1.7,restart:true});h.building=null}}
 if(inp.ab){inp.ab=false;if(h.abcd<=0&&h.st!=='dodge'){h.st='spin';h.t=0;h.spinT=1.35;h.spinTick=0;h.abcd=8/G.bn.spin;h.an.play('2H_Melee_Attack_Spin',{once:true,fade:.06,ts:1.75,restart:true});sfx('ab')}else if(h.abcd>0)msg(`Kasırga ${Math.ceil(h.abcd)} saniye sonra hazır.`,1.2)}
 if(inp.atkP){inp.atkP=false;if(h.st==='attack')h.queued=true;else if(h.st==='idle'||h.st==='run'||h.st==='build'){if(h.ct<=0)h.ci=0;startAttack(h)}}
 h.ct-=dt;
 switch(h.st){
 case'dodge':{h.t+=dt;const k=h.t<.3?7.5:2;moveHero(h,Math.sin(h.face),Math.cos(h.face),k,dt);if(h.t>=.36)h.st='idle';break}
 case'jump':{h.t+=dt;const k=h.t/h.jd,air=k>.18&&k<.78;if(air){const f=(k-.18)/.6;h.jy=Math.sin(f*Math.PI)*.9;h.inv=Math.max(h.inv,.05);const dx=mv?inp.x:Math.sin(h.face),dz=mv?inp.z:Math.cos(h.face);if(mv)h.face+=angD(Math.atan2(inp.x,inp.z),h.face)*Math.min(1,dt*6);moveHero(h,dx,dz,spd*1.25,dt,true)}else if(h.jy>0){h.jy=0;burst(h.x,.05,h.z,0x8a7a6a,8,1.6,.4,.5);ring(h.x,h.z,.8,0xc8b090,.3);sfx('hitw',.6)}if(h.t>=h.jd){h.jy=0;h.st='idle'}break}
 case'spin':{h.t+=dt;h.spinTick-=dt;if(mv){moveHero(h,inp.x,inp.z,spd*.55,dt)}if(h.spinTick<=0&&h.t>.15){h.spinTick=.22;const R=2.1*Math.sqrt(G.bn.spin);let n=0;for(const e of G.en){if(e.dead||e.rise>0)continue;if(d2(h.x,h.z,e.x,e.z)<R+e.r){const a=Math.atan2(e.x-h.x,e.z-h.z);hitE(e,hDmg()*.6*G.bn.spind,{kx:Math.sin(a),kz:Math.cos(a),kb:2.5*G.bn.kb,hero:1});n++}}slash(h.x,h.z,h.t*14,4.5,R,0,0xffd0a0,.18);hitPropsArc(h.x,h.z,0,R,7);if(n){hitstop(.035);shake(.06);sfx('hit',.7,1)}}if(h.t>=h.spinT)h.st='idle';break}
 case'attack':{h.t+=dt;const C=COMBO[h.ci];if(!h.hitDone&&h.t>=h.dur*C.hit){h.hitDone=true;heroHit(h)}if(mv&&h.t<h.dur*C.hit*.8){h.face+=angD(Math.atan2(inp.x,inp.z),h.face)*Math.min(1,dt*10)}
  const cont=h.queued||inp.atk;if(h.t>=h.dur*.68&&cont){h.ci=(h.ci+1)%3;startAttack(h)}else if(h.t>=h.dur*.8&&mv){h.st='run';h.ct=.45;h.ci=(h.ci+1)%3}else if(h.t>=h.dur){h.st='idle';h.ct=.45;h.ci=(h.ci+1)%3}break}
 default:{if(h.t<0){h.t+=dt;if(h.t<0)break}
  if(mv){moveHero(h,inp.x,inp.z,spd,dt);h.face+=angD(Math.atan2(inp.x,inp.z),h.face)*Math.min(1,dt*14);h.st='run';h.an.play('Running_A',{ts:spd/3.7*1.1});h.building=null}
  else{let site=null,bd=1.75;for(const b of G.blds){if(b.done)continue;const d=d2(h.x,h.z,b.x+.5,b.z+.5);if(d<bd){bd=d;site=b}}
   if(site){h.st='build';h.building=site;h.face+=angD(Math.atan2(site.x+.5-h.x,site.z+.5-h.z),h.face)*Math.min(1,dt*10);h.an.play('Interact',{ts:1.3});site.prog+=dt*G.bn.build/BT[site.t].bt/(site.up?1.5:1);site.hp=Math.min(site.mx,Math.max(site.hp,site.mx*site.prog));if(Math.random()<dt*3){burst(site.x+.5,.5,site.z+.5,0xffc070,3,1.2,.4);sfx('hammer',.4)}if(site.prog>=1)finishBld(site)}
   else{h.building=null;h.st='idle';h.an.play('Idle');if(G.auto&&!inp.atk){const e=softTarget(h,1.5);if(e&&h.ct<=-.25){h.ci=0;startAttack(h)}}}}
  if(inp.atk&&h.st!=='attack'){if(h.ct<=0)h.ci=0;startAttack(h)}}
 }}
/* şövalye çarpışması: yarıçaplı daire, köşelerde kayar; katı karenin içine düşerse en yakın boş kareye çıkar */
const HR=.24,TRR=.2;
function solidT(X,Z,air){if(!inB(X,Z)||X<1||Z<1||X>GW-2||Z>GH-2)return true;const i=idx(X,Z);if(block[i]===1)return false;if(block[i]!==0)return true;const b=G.grid[i];return!!(b&&b.done&&b.t==='wall'&&!air)}
function collideHero(h,air){for(let it=0;it<2;it++){const X0=Math.floor(h.x),Z0=Math.floor(h.z);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const X=X0+dx,Z=Z0+dz;if(inB(X,Z)&&block[idx(X,Z)]===1){/* ağaç, kaya, mezar: kare değil ince gövde, etrafından kayarak geçilir */const ex=h.x-(X+.5),ez=h.z-(Z+.5),d=Math.hypot(ex,ez),m=TRR+HR;if(d<m){if(d<1e-4){h.x+=m;continue}h.x+=ex/d*(m-d);h.z+=ez/d*(m-d)}continue}if(!solidT(X,Z,air)||(!dx&&!dz))continue;const cx=clamp(h.x,X,X+1),cz=clamp(h.z,Z,Z+1),ex=h.x-cx,ez=h.z-cz,d=Math.hypot(ex,ez);if(d<HR&&d>1e-5){h.x+=ex/d*(HR-d);h.z+=ez/d*(HR-d)}}}
 if(solidT(Math.floor(h.x),Math.floor(h.z),air))unstuckHero(h)}
function unstuckHero(h){const X0=Math.floor(h.x),Z0=Math.floor(h.z);let best=null,bd=1e9;for(let r=1;r<=6&&!best;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const X=X0+dx,Z=Z0+dz;if(solidT(X,Z))continue;const cx=clamp(h.x,X+HR,X+1-HR),cz=clamp(h.z,Z+HR,Z+1-HR),d=Math.hypot(cx-h.x,cz-h.z);if(d<bd){bd=d;best=[cx,cz]}}
 if(best){h.x=best[0];h.z=best[1]}else{h.x=CC.x;h.z=CC.z+2.4}}
function moveHero(h,dx,dz,sp,dt,air){const l=Math.hypot(dx,dz);if(l<.01)return;let step=sp*dt;
 /* hızlı hareket (takla) kare atlamasın diye küçük adımlarla ilerle */
 while(step>0){const s=Math.min(step,.2);step-=s;let nx=h.x+dx/l*s,nz=h.z+dz/l*s;
  if(solidT(Math.floor(nx),Math.floor(nz),air)){if(!solidT(Math.floor(nx),Math.floor(h.z),air))nz=h.z;else if(!solidT(Math.floor(h.x),Math.floor(nz),air))nx=h.x;else{nx=h.x;nz=h.z}}
  h.x=nx;h.z=nz;collideHero(h,air)}}
function hurtHero(d,src){const h=G.hero;if(h.dead||h.inv>0)return;d*=G.bn.harm;h.hp-=d;h.flash=.15;shake(.08);sfx('hurt');burst(h.x,.8,h.z,0xc02020,6,1.5,.4);floatTxt(Math.round(d),h.x,1.4,h.z,'r');
 if(h.hp<=0){h.dead=true;h.rt=10*G.bn.resp;h.st='dead';h.an.play('Death_A',{once:true,fade:.05});later(1.2,()=>{if(h.dead){h.hold.visible=false;h.ring.visible=false}});msg('Şövalye düştü. Kalede yeniden kalkacak.',3);sfx('die');return}
 if(d>h.mx*.06&&(h.st==='idle'||h.st==='run')){h.an.play('Hit_A',{once:true,fade:.04,ts:1.4,restart:true});h.st='idle';h.t=-.25}}

/* ---------- yapılar ---------- */
const costOf=t=>Math.round(BT[t].c*G.bn.cost);
const upCost=b=>Math.round(BT[b.t].c*.9*b.lv*G.bn.cost);
function canPlace(x,z){if(!inB(x,z)||x<1||z<1||x>GW-2||z>GH-2)return false;const i=idx(x,z);if(block[i]||G.grid[i])return false;for(const e of G.en)if(!e.dead&&Math.floor(e.x)===x&&Math.floor(e.z)===z)return false;return true}
function placeSite(t,x,z){const b={t,x,z,lv:1,hp:20,mx:BT[t].hp*(t==='wall'?G.bn.wall:1),done:false,prog:0,cd:0,up:false};b.vis=siteVis();b.vis.position.set(x+.5,0,z+.5);scene.add(b.vis);b.bar=mkBar(.8,'y');G.blds.push(b);G.grid[idx(x,z)]=b;G.dirty=true;return b}
function finishBld(b){b.done=true;b.up=false;scene.remove(b.vis);if(b.scaf){scene.remove(b.scaf);b.scaf=null}b.vis=bldVis(b.t,b.lv);b.vis.position.set(b.x+.5,0,b.z+.5);scene.add(b.vis);b.hp=b.mx;ring(b.x+.5,b.z+.5,1.2,0xffc060,.5);burst(b.x+.5,.5,b.z+.5,0xffc070,14,2,.7);sfx('build');G.dirty=true;b.pop=.25}
function startUpgrade(b){const c=upCost(b);if(G.gold<c||b.lv>=3||!b.done)return false;G.gold-=c;b.lv++;b.mx*=1.4;b.up=true;b.done=false;b.prog=0;b.scaf=siteVis();b.scaf.position.copy(b.vis.position);scene.add(b.scaf);return true}
function sellVal(b){let v=BT[b.t].c*G.bn.cost;for(let l=1;l<b.lv;l++)v+=BT[b.t].c*.9*l*G.bn.cost;return v*(b.done?.6:.9)*(b.hp/b.mx)}
function sellBld(b){G.gold+=Math.round(sellVal(b));destroyBld(b,true)}
function destroyBld(b,quiet){scene.remove(b.vis);if(b.scaf)scene.remove(b.scaf);scene.remove(b.bar);G.blds.splice(G.blds.indexOf(b),1);G.grid[idx(b.x,b.z)]=null;G.dirty=true;if(!quiet){burst(b.x+.5,.6,b.z+.5,0x8a7a6a,18,3,.8);chips(b.x+.5,.6,b.z+.5,6,0x6a6670);shake(.12);sfx('crash')}}
function hurtBld(b,d,e){b.hp-=d;b.shk=.15;if(e&&b.t==='wall'&&G.bn.thorns)hitE(e,G.bn.thorns);if(b.hp<=0)destroyBld(b)}
function hurtCastle(d){G.castle.hp-=d;G.castleHit=.2;if(G.castle.hp<=0&&!G.over)gameOver()}

/* ---------- gece planı ---------- */
const PORTG=new THREE.TorusGeometry(1.1,.12,8,28),PDISC=new THREE.CircleGeometry(1.05,28);
/* geçit: kaleden en az PMIN uzakta, kampların dibinde değil */
const PMIN=20;
function portalOk(X,Z){const i=idx(X,Z);return inB(X,Z)&&block[i]===0&&D[i]<1e8&&d2(X+.5,Z+.5,CC.x,CC.z)>=PMIN&&!(G.camps||[]).some(c=>d2(c.x,c.z,X+.5,Z+.5)<5)}
function edgePoint(a){for(let t=0;t<24;t++){const aa=a+(t%2?1:-1)*Math.ceil(t/2)*.12;let x=CC.x,z=CC.z;const dx=Math.cos(aa),dz=Math.sin(aa);while(x>1.5&&z>1.5&&x<GW-1.5&&z<GH-1.5){x+=dx*.5;z+=dz*.5}
  for(let k=0;k<80;k++){const X=Math.floor(x),Z=Math.floor(z);if(d2(X+.5,Z+.5,CC.x,CC.z)<PMIN)break;if(portalOk(X,Z))return{x:X+.5,z:Z+.5};x-=dx*.5;z-=dz*.5}}
 let best=null,bd=1e9;for(let Z=2;Z<GH-2;Z++)for(let X=2;X<GW-2;X++){if(!portalOk(X,Z))continue;const da=Math.abs(angD(Math.atan2(Z+.5-CC.z,X+.5-CC.x),a));if(da<bd){bd=da;best={x:X+.5,z:Z+.5}}}return best||{x:CC.x,z:2}}
function planNight(){for(const p of G.portals)scene.remove(p);G.portals=[];const n=G.night,nd=Math.min(4,1+Math.floor((n+1)/3)),base=Math.random()*6.28,dirs=[];
 for(let i=0;i<nd;i++)dirs.push(base+i*(6.283/nd)+rnd(-.4,.4));
 G.plan={pts:dirs.map(a=>edgePoint(a)),boss:n%5===0};
 for(const p of G.plan.pts){const g=new THREE.Group(),t=new THREE.Mesh(PORTG,new THREE.MeshStandardMaterial({color:0x40205a,emissive:0x9a40ff,emissiveIntensity:1.2}));t.position.y=1.15;const dk=new THREE.Mesh(PDISC,new THREE.MeshBasicMaterial({color:0x2a0a40,transparent:true,opacity:.85,side:THREE.DoubleSide}));dk.position.y=1.15;const gl=glowSp(0xa040ff,3);gl.position.y=1.15;g.add(t,dk,gl);g.position.set(p.x,0,p.z);g.lookAt(CC.x,0,CC.z);scene.add(g);G.portals.push(g)}}
const hpMul=n=>1+.2*(n-1)+.02*(n-1)*(n-1);
function buildQueue(){const n=G.night,P=G.plan.pts,types=Object.keys(ET).filter(k=>ET[k].from<=n);let B=12+9*n+.75*n*n;const q=[],dur=Math.min(26+n*1.5,48);
 while(B>0){let k=pick(types);if(Math.random()<.35)k='minion';if(n>=2&&Math.random()<.12)k='rogue';const c=ET[k].cost;B-=c;const pi=ri(0,P.length-1),t=rnd(0,dur);const g=Math.random()<.5?ri(2,4):1;for(let j=0;j<g&&B>-2;j++)q.push({t:t+j*.5,k,p:pi});if(g>1)B-=c*(g-1)}
 if(G.plan.boss){const b=BOSS[(G.night/5-1)%BOSS.length];q.push({t:6,k:b.k,p:0,boss:b})}
 q.sort((a,b)=>a.t-b.t);G.queue=q}
function startNight(){G.phase='night';G.nt=0;buildQueue();msg(G.plan.boss?'Gece çöktü. Bu gece bir boss kalkıyor!':'Gece çöktü. Ölüler topraktan kalkıyor.',3);sfx('horn')}
function dawn(){G.phase='day';G.t=40;G.night++;let inc=40+G.bn.tax;for(const b of G.blds)if(b.t==='mine'&&b.done)inc+=Math.round(BT.mine.gold*Math.pow(1.6,b.lv-1)*G.bn.mine);G.gold+=inc;
 const h=G.hero;if(!h.dead)h.hp=Math.min(h.mx,h.hp+h.mx*.5);G.castle.hp=Math.min(G.castle.mx,G.castle.hp+G.castle.mx*.05);
 spawnProps(Math.min(10,30-G.props.length));campsDawn();msg(`Şafak söktü. ${inc} altın geldi.`,3);sfx('dawn');planNight();openBoons()}

/* ---------- düşmanlar ---------- */
function spawnE(k,x,z,boss,o){const def=boss||(o&&o.def)||ET[k],m=(boss?.55+.45*hpMul(G.night):hpMul(G.night))*(o&&o.hm||1);
 const c=makeChar(def.m,def.s,CLIPS.s,{w:def.w,wl:def.wl,tint:def.tint,glow:def.glow});
 const e={k,def,...c,x,z,hp:def.hp*m,mx:def.hp*m,dmg:(def.dmg||0)*(1+.08*(G.night-1)),cd:rnd(.5,1.5),r:def.r,slowT:0,slow:0,stun:0,boss:!!boss,ox:rnd(-.25,.25),oz:rnd(-.25,.25),vx:0,vz:1,face:rnd(0,6),kbx:0,kbz:0,stag:0,atkT:-1,flash:0,rise:1.6,st:6,dead:false,dt:0};
 {const nx=x+rnd(-.45,.45),nz=z+rnd(-.45,.45),X=Math.floor(nx),Z=Math.floor(nz);if(inB(X,Z)&&block[idx(X,Z)]===0&&!G.grid[idx(X,Z)]){e.x=nx;e.z=nz}}
 if(o&&o.camp){e.camp=o.camp;e.hx=e.x;e.hz=e.z}
 e.hold.position.set(e.x,0,e.z);scene.add(e.hold);e.bar=mkBar(boss?1.8:.6,'r');
 e.an.play('Spawn_Ground_Skeletons',{once:true,ts:2.2});burst(e.x,.1,e.z,0x6a5a4a,8,1.2,.6,.8);
 G.en.push(e);if(boss){G.bossE=e;msg(`${boss.n} kalktı!`,3);sfx('boss');shake(.25)}return e}
function hitE(e,d,o={}){if(e.dead)return;d=Math.max(d*.3,d-(e.def.armor||0));e.hp-=d;e.flash=.12;
 if(o.hero&&G.bn.vamp){const h=G.hero;h.hp=Math.min(h.mx,h.hp+d*G.bn.vamp)}
 if(o.kb){const lead=e.def===CLEAD||e.def===CLORD,res=e.boss?.12:lead?.15:e.k==='brute'||e.k==='warrior'?.55:1;e.kbx+=o.kx*o.kb*res;e.kbz+=o.kz*o.kb*res;if(!e.boss&&!lead&&e.rise<=0&&!(e.camp&&Math.random()<.65)){e.stag=Math.max(e.stag,.28*res);e.atkT=-1;e.an.play(Math.random()<.5?'Hit_A':'Hit_B',{once:true,fade:.04,ts:1.6,restart:true})}}
 if(o.hero){burst(e.x,.7,e.z,0xffffff,4,2.5,.25,1.5);burst(e.x,.7,e.z,0xc8b890,4,2,.4);chips(e.x,.7,e.z,2)}
 floatTxt(Math.round(d),e.x+rnd(-.2,.2),e.boss?2.4:1.3,e.z,o.crit?'c':o.hero?'w':'s');
 if(e.hp<=0)killE(e)}
function killE(e){if(e.dead)return;e.dead=true;e.dt=0;G.kills++;const g=Math.round((e.boss?150:e.def.cost*2.2)*G.bn.loot);G.gold+=g;
 chips(e.x,.8,e.z,e.boss?16:6);burst(e.x,.6,e.z,0xc8b890,e.boss?30:8,2.5,.6);if(e.def.glow)burst(e.x,.6,e.z,e.def.glow,14,2,.6);if(g>=4||e.boss)floatTxt('+'+g,e.x,1.7,e.z,'g');
 e.an.play('Death_C_Skeletons',{once:true,fade:.05,ts:1.3});scene.remove(e.bar);sfx('bones');
 const h=G.hero;if(h&&!h.dead){h.xp+=e.def.cost||10;if(h.xp>=10+h.lvl*8){h.xp=0;h.lvl++;h.mx=(HERO.hp+G.bn.hhp)*(1+.08*(h.lvl-1));h.hp=h.mx;floatTxt('Seviye '+h.lvl,h.x,1.8,h.z,'y');ring(h.x,h.z,1.5,0xffd060,.6);sfx('lvl')}}
 if(e.def.boom)boom(e);if(e.boss)bossDown(e);if(e.camp)campKill(e)}
function boom(e){ring(e.x,e.z,1.8,0x90ff40,.5);burst(e.x,.4,e.z,0x90ff40,28,3.5,.7);shake(.2);const R=1.8,d=(e.def.boom||60)*(1+.05*(G.night-1));for(const b of G.blds.slice())if(d2(e.x,e.z,b.x+.5,b.z+.5)<R)hurtBld(b,d);if(d2(e.x,e.z,G.hero.x,G.hero.z)<R)hurtHero(d*.5);if(castleDist(e.x,e.z)<R)hurtCastle(d);sfx('boom')}
function bossDown(e){G.bosses++;G.bossE=null;G.gold+=150;hitstop(.25);shake(.35);banner(`${e.def.n} yenildi`,'Ganimetini seç.');later(1.6,()=>openBoons(true))}
const castleDist=(x,z)=>Math.max(0,Math.max(Math.abs(x-CC.x),Math.abs(z-CC.z))-CH);
function bestNb(tx,tz){let bi=-1,bd=1e9;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const X=tx+dx,Z=tz+dz;if(!inB(X,Z))continue;const v=idx(X,Z);if(block[v]===1)continue;if(dx&&dz){const a=idx(tx+dx,tz),b=idx(tx,tz+dz);if(block[a]===1||block[b]===1||G.grid[a]||G.grid[b])continue}if(D[v]<bd){bd=D[v];bi=v}}return bi}
function okTile(e,x,z){const X=Math.floor(x),Z=Math.floor(z);if(!inB(X,Z))return false;const i=idx(X,Z);return i===idx(Math.floor(e.x),Math.floor(e.z))||(block[i]!==1&&!G.grid[i])}
function moveE(e,tx,tz,sp,dt){if(e.unst>0){e.unst-=dt;tx=Math.floor(e.x)+.5;tz=Math.floor(e.z)+.5}
 const dx=tx-e.x,dz=tz-e.z,l=Math.hypot(dx,dz)||1,s=Math.min(sp*dt,l);let nx=e.x+dx/l*s,nz=e.z+dz/l*s;e.vx=dx/l;e.vz=dz/l;
 if(!okTile(e,nx,nz)){if(okTile(e,nx,e.z))nz=e.z;else if(okTile(e,e.x,nz))nx=e.x;else{nx=e.x;nz=e.z;
  /* köşeye dayandıysa yan yönleri dene */
  for(const r of[.8,-.8,1.57,-1.57]){const c=Math.cos(r),sn=Math.sin(r),vx=(dx*c-dz*sn)/l,vz=(dx*sn+dz*c)/l,ax=e.x+vx*s,az=e.z+vz*s;if(okTile(e,ax,az)){nx=ax;nz=az;break}}}}
 const moved=Math.hypot(nx-e.x,nz-e.z);e.x=nx;e.z=nz;e.moving=1;
 /* bekçi: uzun süre ilerleyemezse karesinin ortasına dön, sonra yolu yeniden bul */
 if(l>.2&&moved<s*.25){e.stk=(e.stk||0)+dt;if(e.stk>.7){e.stk=0;e.unst=.35;e.wp=null}}else e.stk=Math.max(0,(e.stk||0)-dt)}
/* engel varsa kısa yol bul: hedefe doğru 8 yönlü arama, sonraki kareyi döndürür */
const N8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],BQ=new Int32Array(GW*GH),BP=new Int32Array(GW*GH),BS=new Uint32Array(GW*GH);let bStamp=0;
const passE=v=>block[v]!==1&&!G.grid[v];
function bfsNext(sx,sz,tx,tz){bStamp++;const s=idx(sx,sz),t=idx(tx,tz);let h=0,q=0;BQ[q++]=t;BS[t]=bStamp;BP[t]=-1;
 while(h<q){const u=BQ[h++];if(u===s)return BP[u];const ux=u%GW,uz=(u/GW)|0;if(Math.abs(ux-tx)>18||Math.abs(uz-tz)>18)continue;
  for(const [dx,dz] of N8){const X=ux+dx,Z=uz+dz;if(!inB(X,Z))continue;const v=idx(X,Z);if(BS[v]===bStamp)continue;if(v!==s&&!passE(v))continue;if(dx&&dz&&(!passE(idx(ux+dx,uz))||!passE(idx(ux,uz+dz))))continue;BS[v]=bStamp;BP[v]=u;BQ[q++]=v}}
 return -1}
function losClear(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/.25),px=-(z1-z0)/(d||1)*.22,pz=(x1-x0)/(d||1)*.22;
 for(let i=1;i<n;i++){const k=i/n,x=x0+(x1-x0)*k,z=z0+(z1-z0)*k;for(const o of[0,1,-1]){const X=Math.floor(x+px*o),Z=Math.floor(z+pz*o);if(!inB(X,Z)||!passE(idx(X,Z)))return false}}return true}
function chaseMove(e,tx,tz,sp,dt){if(e.unst>0||losClear(e.x,e.z,tx,tz)){e.wp=null;e.nop=false;moveE(e,tx,tz,sp,dt);return}
 e.wpT=(e.wpT||0)-dt;if(!e.wp||e.wpT<=0||d2(e.x,e.z,e.wp.x,e.wp.z)<.2){e.wpT=.4;const n=bfsNext(Math.floor(e.x),Math.floor(e.z),Math.floor(tx),Math.floor(tz));e.wp=n<0?null:{x:n%GW+.5,z:((n/GW)|0)+.5};e.nop=n<0}
 moveE(e,e.wp?e.wp.x:tx,e.wp?e.wp.z:tz,sp,dt)}
function eAttack(e,tg){/* kolunu kaldırır, darbe anında vurur */if(e.cd>0||e.atkT>=0)return;e.atkT=0;e.atkTg=tg;e.atkDur=e.an.dur(e.def.atk)/(1.3);e.an.play(e.def.atk,{once:true,fade:.08,ts:1.3,restart:true})}
function eStrike(e){const tg=e.atkTg,def=e.def;e.cd=def.rate||1.5;
 if(def.boom){killE(e);return}
 if(def.rng){const tx=tg==='c'?CC.x:tg.t?tg.x+.5:tg.x,tz=tg==='c'?CC.z:tg.t?tg.z+.5:tg.z;shootE(e,tg,tx,tz);return}
 const reach=e.r+(e.boss?1.2:.75);
 if(def.slam){ring(e.x+Math.sin(e.face)*.8,e.z+Math.cos(e.face)*.8,def.slam,0xffa040,.4);burst(e.x+Math.sin(e.face)*.8,.1,e.z+Math.cos(e.face)*.8,0x8a7a6a,20,3,.6);shake(.2);sfx('boom');const px=e.x+Math.sin(e.face)*.8,pz=e.z+Math.cos(e.face)*.8;if(d2(px,pz,G.hero.x,G.hero.z)<def.slam)hurtHero(e.dmg);for(const b of G.blds.slice())if(d2(px,pz,b.x+.5,b.z+.5)<def.slam)hurtBld(b,e.dmg,e);if(castleDist(px,pz)<def.slam*.6)hurtCastle(e.dmg);return}
 if(tg==='h'){const h=G.hero;if(!h.dead&&d2(e.x,e.z,h.x,h.z)<reach+.35)hurtHero(e.dmg,e);else sfx('swish',.3)}
 else if(tg==='c'){if(castleDist(e.x,e.z)<e.r+.5){hurtCastle(e.dmg);burst(e.x+(CC.x-e.x)*.3,.8,e.z+(CC.z-e.z)*.3,0x8a8070,4,1.5,.4);sfx('hitw',.4)}}
 else if(G.blds.includes(tg)){hurtBld(tg,e.dmg,e);burst(tg.x+.5,.6,tg.z+.5,0x8a8070,4,1.2,.3);sfx('hitw',.4)}}
function eUpd(e,dt){e.moving=0;if(e.flash>0)e.flash-=dt;
 if(e.dead){e.dt+=dt;return}
 if(e.rise>0){e.rise-=dt;return}
 /* geri savrulma */
 if(Math.abs(e.kbx)+Math.abs(e.kbz)>.05){let nx=e.x+e.kbx*dt,nz=e.z+e.kbz*dt;if(e.def.fly||okTile(e,nx,nz)){e.x=nx;e.z=nz}else if(okTile(e,nx,e.z))e.x=nx;else if(okTile(e,e.x,nz))e.z=nz;const f=Math.exp(-11*dt);e.kbx*=f;e.kbz*=f}
 if(e.stag>0){e.stag-=dt;return}
 if(e.stun>0){e.stun-=dt;return}
 e.cd-=dt;if(e.slowT>0)e.slowT-=dt;
 const def=e.def,sp=def.spd*(e.slowT>0?1-e.slow:1);
 if(e.atkT>=0){e.atkT+=dt;const tg=e.atkTg;const tx=tg==='h'?G.hero.x:tg==='c'?CC.x:tg.x+.5,tz=tg==='h'?G.hero.z:tg==='c'?CC.z:tg.z+.5;if(e.atkT<e.atkDur*def.hit*.7)e.face+=angD(Math.atan2(tx-e.x,tz-e.z),e.face)*Math.min(1,dt*8);
  if(!e.struck&&e.atkT>=e.atkDur*def.hit){e.struck=true;eStrike(e);if(e.dead)return}if(e.atkT>=e.atkDur){e.atkT=-1;e.struck=false}return}
 if(def.heal){e.ht=(e.ht||2)-dt;if(e.ht<=0){e.ht=3;let any=0;for(const o of G.en)if(o!==e&&!o.dead&&o.hp<o.mx&&d2(o.x,o.z,e.x,e.z)<3.2){o.hp=Math.min(o.mx,o.hp+def.heal*hpMul(G.night));any=1}if(any)ring(e.x,e.z,3.2,0x60e0ff,.6)}}
 if(def.summon){e.st-=dt;if(e.st<=0){e.st=9;for(let i=0;i<3;i++)spawnE(def.summon,e.x+rnd(-1.2,1.2),e.z+rnd(-1.2,1.2));ring(e.x,e.z,2,def.glow||0x40e0ff,.6);e.an.play('Spellcast_Summon',{once:true,ts:2});e.stag=.8;return}}
 if(e.camp){campAI(e,dt,sp);return}
 const h=G.hero,hd=h.dead?99:d2(e.x,e.z,h.x,h.z);
 if(def.rng){let tg=null,td=def.rng;if(hd<td){tg='h';td=hd}const cd=castleDist(e.x,e.z);if(cd<td){tg='c';td=cd}for(const b of G.blds){const d=d2(e.x,e.z,b.x+.5,b.z+.5)-.4;if(d<td){td=d;tg=b}}
  if(tg){const tx=tg==='h'?h.x:tg==='c'?CC.x:tg.x+.5,tz=tg==='h'?h.z:tg==='c'?CC.z:tg.z+.5;e.face+=angD(Math.atan2(tx-e.x,tz-e.z),e.face)*Math.min(1,dt*8);eAttack(e,tg);if(e.atkT<0)e.an.play('Idle_Combat');return}}
 else if(hd<e.r+(e.boss?1.1:.7)||e.nop&&hd<e.r+1.05){e.face+=angD(Math.atan2(h.x-e.x,h.z-e.z),e.face)*Math.min(1,dt*8);eAttack(e,'h');if(e.atkT<0)e.an.play('Idle_Combat');return}
 else if(hd<(e.chs>0?4.5:3)&&!e.boss&&e.k!=='cursed'){e.chs=1.5;chaseMove(e,h.x,h.z,sp,dt);walkAnim(e,sp);return}
 if(e.chs>0)e.chs-=dt;
 if(castleDist(e.x,e.z)<e.r+.5){e.face+=angD(Math.atan2(CC.x-e.x,CC.z-e.z),e.face)*Math.min(1,dt*8);eAttack(e,'c');if(e.atkT<0)e.an.play('Idle_Combat');return}
 const tx=Math.floor(e.x),tz=Math.floor(e.z),nb=bestNb(tx,tz);
 if(nb<0||D[nb]>=1e8){moveE(e,CC.x,CC.z,sp,dt);walkAnim(e,sp);return}
 const b=G.grid[nb],nx=nb%GW,nz=(nb/GW)|0;
 if(b){if(Math.max(Math.abs(e.x-(nx+.5)),Math.abs(e.z-(nz+.5)))<.5+e.r+.12){e.face+=angD(Math.atan2(nx+.5-e.x,nz+.5-e.z),e.face)*Math.min(1,dt*8);eAttack(e,b);if(e.atkT<0)e.an.play('Idle_Combat');return}moveE(e,nx+.5,nz+.5,sp,dt);walkAnim(e,sp);return}
 moveE(e,nx+.5+e.ox,nz+.5+e.oz,sp,dt);walkAnim(e,sp)}
function walkAnim(e,sp){e.face+=angD(Math.atan2(e.vx,e.vz),e.face)*.2;e.an.play(e.def.walk,{ts:e.def.wts*sp/e.def.spd*(e.boss?1:1)})}
const ARG=new THREE.BoxGeometry(.04,.04,.45),ARM=new THREE.MeshBasicMaterial({color:0xe0d0a0}),EARM=new THREE.MeshBasicMaterial({color:0x9ab0ff});
const FBG=new THREE.SphereGeometry(.16,10,8),FBM=new THREE.MeshBasicMaterial({color:0xff7020}),MBM=new THREE.MeshBasicMaterial({color:0x60e0ff});
function shootE(e,tg,tx,tz){const mage=e.k==='mage'||e.k==='b_lich';const m=new THREE.Mesh(mage?FBG:ARG,mage?MBM:EARM);if(mage)m.add(glowSp(0x60e0ff,.9));m.position.set(e.x,.8,e.z);scene.add(m);G.proj.push({m,kind:'e',x:e.x,y:.8,z:e.z,tx,tz,tg,dmg:e.dmg,spd:mage?8:13})}
function sepE(){const H=new Map();for(const e of G.en){if(e.dead)continue;const k=(Math.floor(e.x)<<8)|Math.floor(e.z);let a=H.get(k);if(!a)H.set(k,a=[]);a.push(e)}
 const h=G.hero;
 for(const e of G.en){if(e.dead)continue;const X=Math.floor(e.x),Z=Math.floor(e.z);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const a=H.get(((X+dx)<<8)|(Z+dz));if(!a)continue;for(const o of a){if(o===e)continue;const dd=d2(e.x,e.z,o.x,o.z),m=e.r+o.r;if(dd<m&&dd>.001){const p=(m-dd)*.25,nx=e.x+(e.x-o.x)/dd*p,nz=e.z+(e.z-o.z)/dd*p;if(okTile(e,nx,nz)){e.x=nx;e.z=nz}}}}
  if(!h.dead){const dd=d2(e.x,e.z,h.x,h.z),m=e.r+.3;if(dd<m&&dd>.001){const p=(m-dd)*.5,nx=e.x+(e.x-h.x)/dd*p,nz=e.z+(e.z-h.z)/dd*p;if(okTile(e,nx,nz)){e.x=nx;e.z=nz}}}}}

/* ---------- mermiler ---------- */
function shoot(kind,x,y,z,tg,dmg,o={}){const geo=kind==='arrow'?ARG:FBG,mat=kind==='arrow'?ARM:FBM;const m=new THREE.Mesh(geo,mat);if(kind==='fire')m.add(glowSp(0xff7020,1.1));m.position.set(x,y,z);scene.add(m);
 const p={m,kind,x,y,z,tg,dmg,spd:kind==='arrow'?16:0,o,tx:tg.x,tz:tg.z};if(kind==='fire'){const d=d2(x,z,tg.x,tg.z);p.T=p.t=.35+d*.07;p.sx=x;p.sz=z;p.sy=y}G.proj.push(p)}
function projUpd(dt){for(let i=G.proj.length-1;i>=0;i--){const p=G.proj[i];let hit=false;
 if(p.kind==='fire'){p.t-=dt;const k=1-p.t/p.T;p.x=p.sx+(p.tx-p.sx)*k;p.z=p.sz+(p.tz-p.sz)*k;p.y=p.sy*(1-k)+Math.sin(k*Math.PI)*2.2;if(p.t<=0){hit=true;const R=p.o.splash||1.8;for(const e of G.en)if(!e.dead&&d2(e.x,e.z,p.tx,p.tz)<R+e.r)hitE(e,p.dmg,{kx:(e.x-p.tx),kz:(e.z-p.tz),kb:2});ring(p.tx,p.tz,R,0xff8030,.45);burst(p.tx,.3,p.tz,0xff8030,18,3,.6);shake(.05);sfx('boom',.5)}}
 else{let tx,ty,tz;if(p.kind==='e'){if(p.tg==='c'){tx=CC.x;tz=CC.z;ty=1}else if(p.tg==='h'){tx=G.hero.x;tz=G.hero.z;ty=.8}else{tx=p.tg.x+.5;tz=p.tg.z+.5;ty=.8}}else{if(!p.tg.dead){p.tx=p.tg.x;p.tz=p.tg.z}tx=p.tx;tz=p.tz;ty=.6}
  const dx=tx-p.x,dy=ty-p.y,dz=tz-p.z,l=Math.hypot(dx,dy,dz),s=p.spd*dt;
  if(l<=s+.15){hit=true;if(p.kind==='e'){if(p.tg==='c')hurtCastle(p.dmg);else if(p.tg==='h')hurtHero(p.dmg);else if(G.blds.includes(p.tg))hurtBld(p.tg,p.dmg)}else{if(!p.tg.dead)hitE(p.tg,p.dmg,{kx:dx/l,kz:dz/l,kb:.6})}}
  else{p.x+=dx/l*s;p.y+=dy/l*s;p.z+=dz/l*s;p.m.lookAt(tx,ty,tz)}}
 p.m.position.set(p.x,p.y,p.z);if(hit){scene.remove(p.m);G.proj.splice(i,1)}}}

/* ---------- kuleler ---------- */
function targetIn(x,z,r){let best=null,bd=1e9;for(const e of G.en){if(e.dead||e.rise>0)continue;const d=d2(x,z,e.x,e.z);if(d>r+e.r)continue;const c=castleDist(e.x,e.z);if(c<bd){bd=c;best=e}}return best}
function towerUpd(b,dt){if(!b.done)return;const T=BT[b.t],L=b.lv,x=b.x+.5,z=b.z+.5;b.cd-=dt;if(b.cd>0)return;
 const rng=(T.rng||0)*Math.pow(1.08,L-1)*G.bn.trng,dmg=(T.dmg||0)*Math.pow(1.45,L-1)*G.bn.tdmg*(b.t==='archer'?G.bn.archer:1)*(nearBrazier(x,z)?1.2:1);
 switch(b.t){
 case'archer':{const e=targetIn(x,z,rng);if(e){const hd=b.vis.userData.head;if(hd){hd.rotation.y=Math.atan2(e.x-x,e.z-z)}shoot('arrow',x,1.6+.15*L,z,e,dmg);b.cd=T.rate;sfx('bow',.3)}break}
 case'fire':{const e=targetIn(x,z,rng);if(e){shoot('fire',x,1.9,z,{x:e.x+e.vx*.4,z:e.z+e.vz*.4},dmg,{splash:T.splash});b.cd=T.rate;sfx('fire',.4)}break}
 case'storm':{let e=targetIn(x,z,rng);if(e){const hit=[e];let cur=e;for(let k=1;k<T.chain+(L-1);k++){let nx=null,nd=2.8;for(const o of G.en)if(!o.dead&&!hit.includes(o)){const d=d2(cur.x,cur.z,o.x,o.z);if(d<nd){nd=d;nx=o}}if(!nx)break;hit.push(nx);cur=nx}
  let pv=new THREE.Vector3(x,1.95+.15*L,z);for(const h of hit){const v=new THREE.Vector3(h.x,.7,h.z);bolt(zig(pv,v),0xc0a0ff);pv=v;hitE(h,dmg)}b.cd=T.rate;sfx('zap',.4)}break}
 case'spirit':{let any=false;for(const e of G.en)if(!e.dead&&d2(x,z,e.x,e.z)<rng+e.r){any=true;e.slowT=1.3;e.slow=Math.max(e.slow,T.slow+.05*(L-1));hitE(e,dmg)}if(any){ring(x,z,rng,0x60ffb0,.6);b.cd=T.rate}break}
 case'altar':{const hv=T.heal*Math.pow(1.5,L-1);for(const o of G.blds)if(o!==b&&o.done&&d2(x,z,o.x+.5,o.z+.5)<5)o.hp=Math.min(o.mx,o.hp+hv);const h=G.hero;if(!h.dead&&d2(x,z,h.x,h.z)<5)h.hp=Math.min(h.mx,h.hp+hv);if(castleDist(x,z)<4)G.castle.hp=Math.min(G.castle.mx,G.castle.hp+hv);b.cd=1;break}
 }}
function castleUpd(dt){const c=G.castle;c.cd-=dt;if(c.cd>0)return;const e=targetIn(CC.x,CC.z,8.5);if(e){shoot('arrow',CC.x+rnd(-1,1),2.4,CC.z+rnd(-1,1),e,11*(1+.06*(G.night-1)));c.cd=.9*G.bn.crate}}

function later(t,f){G.timed.push({t,f})}
const inp={x:0,z:0,atk:false,atkP:false,dodge:false,ab:false,jump:false,aim:null};

/* ---------- ana adım ---------- */
/* ---------- kırılabilir variller, sandıklar, hazineler ---------- */
const PT={barrel:{a:'d_barrel_large',s:.36,hp:1,g:[5,12],w:6,c:0x7a4a28},crate:{a:'d_crates_stacked',s:.33,hp:2,g:[9,18],w:3,c:0x8a6a40},chest:{a:'d_chest_gold',s:.4,hp:3,g:[35,60],w:1,c:0xc8a040}};
function spawnProps(n){for(let k=0,tries=0;k<n&&tries<n*40;tries++){const x=ri(3,GW-4),z=ri(3,GH-4),i=idx(x,z);if(block[i]!==0||G.grid[i]||d2(x+.5,z+.5,CC.x,CC.z)<5||d2(x+.5,z+.5,G.hero.x,G.hero.z)<2)continue;
  if(G.plan&&G.plan.pts.some(p=>d2(p.x,p.z,x+.5,z+.5)<2.5))continue;if(G.camps.some(c=>d2(c.x,c.z,x+.5,z+.5)<3.5))continue;
  let r=Math.random()*10,t='barrel';if(r<1)t='chest';else if(r<4)t='crate';const T=PT[t];
  const vis=prop(T.a,T.s,x+.5,0,z+.5,Math.random()*6.28);if(t==='chest'){const gl=glowSp(0xffc040,2.2);gl.position.y=1.4;vis.add(gl)}scene.add(vis);block[i]=3;G.props.push({t,x,z,hp:T.hp,vis,shk:0});k++}}
function hitPropsArc(x,z,face,r,arc){let n=0;for(const p of G.props.slice()){const px=p.x+.5,pz=p.z+.5,d=d2(x,z,px,pz);if(d>r+.35)continue;if(arc<6.2&&Math.abs(angD(Math.atan2(px-x,pz-z),face))>arc/2&&d>.8)continue;hitProp(p);n++}return n}
function hitProp(p){p.hp--;p.shk=.18;const T=PT[p.t];burst(p.x+.5,.4,p.z+.5,T.c,5,1.6,.35);if(p.hp>0){sfx('hitw',.8);return}
 scene.remove(p.vis);block[idx(p.x,p.z)]=0;G.props.splice(G.props.indexOf(p),1);chips(p.x+.5,.4,p.z+.5,p.t==='chest'?10:7,T.c);burst(p.x+.5,.4,p.z+.5,0xffd060,p.t==='chest'?20:8,2,.5);sfx('crash');
 const g=Math.round(rnd(T.g[0],T.g[1])*(1+.1*(G.night-1))*G.bn.loot),nc=p.t==='chest'?10:Math.min(6,Math.ceil(g/3));
 for(let i=0;i<nc;i++){const m=new THREE.Mesh(COING,COINM);m.add(glowSp(0xffc040,.45));m.position.set(p.x+.5,.3,p.z+.5);scene.add(m);const a=Math.random()*6.28,s=rnd(.8,2.2);G.coins.push({m,x:p.x+.5,y:.3,z:p.z+.5,vx:Math.cos(a)*s,vy:rnd(3,4.5),vz:Math.sin(a)*s,t:0,v:Math.floor(g/nc)+(i<g%nc?1:0)})}
 if(p.t==='chest'){floatTxt('Hazine!',p.x+.5,1.4,p.z+.5,'y');shake(.1)}}
const COING=new THREE.CylinderGeometry(.07,.07,.02,10).rotateX(Math.PI/2),COINM=new THREE.MeshStandardMaterial({color:0xffc040,metalness:.8,roughness:.3,emissive:0x664400});
function coinUpd(dt){const h=G.hero;for(let i=G.coins.length-1;i>=0;i--){const c=G.coins[i];c.t+=dt;
  if(c.t<.55||h.dead&&c.t<8){c.vy-=14*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;if(c.y<.08){c.y=.08;c.vy*=-.35;c.vx*=.6;c.vz*=.6}}
  else{const dx=h.x-c.x,dz=h.z-c.z,dy=.7-c.y,d=Math.hypot(dx,dz,dy),sp=4+c.t*10;if(d<.25||h.dead){G.gold+=c.v;G.coins.splice(i,1);scene.remove(c.m);sfx('coin',.6);if(!h.dead)floatTxt('+'+c.v,h.x,1.5,h.z,'g');continue}c.x+=dx/d*Math.min(d,sp*dt);c.y+=dy/d*Math.min(d,sp*dt);c.z+=dz/d*Math.min(d,sp*dt)}
  c.m.position.set(c.x,c.y,c.z);c.m.rotation.y+=dt*8}
 if(!META.tutP&&!h.dead)for(const p of G.props)if(d2(h.x,h.z,p.x+.5,p.z+.5)<2.2){META.tutP=1;saveMeta();msg('Varil ve sandıkları kır, içinden altın çıkar. Altın sandıklar hazine dolu.',4);break}}
/* ---------- kamplar: zor yaratıklar, temizleyince kalıcı güç ---------- */
const CAMPN=['Kemik Ocağı','Çürük Höyük','Kara Sunak','Kemik Lordunun Kampı'];
const CLEAD={...ET.warrior,n:'Kamp reisi',s:.6,hp:ET.warrior.hp*3.2,dmg:ET.warrior.dmg*1.5,armor:6,glow:0xff4020,r:.45,cost:12};
const CLORD={...ET.brute,n:'Kemik Lordu',s:.78,hp:ET.brute.hp*4,dmg:ET.brute.dmg*1.35,armor:5,glow:0xb040ff,r:.55,slam:2,cost:20,atk:'2H_Melee_Attack_Chop'};
function campVis(elite){const g=new THREE.Group(),disc=new THREE.Mesh(new THREE.CircleGeometry(2.7,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:elite?0x2a0a30:0x2a0c08,transparent:true,opacity:.55,depthWrite:false}));disc.position.y=.02;g.add(disc);
 g.add(prop('d_torch_lit',1.7,0,0,0));const fl=glowSp(elite?0xb050ff:0xff5020,2.6);fl.position.y=1.1;g.add(fl);
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;g.add(prop(elite?'d_banner_patternA_red':'d_banner_red',.3,Math.cos(a)*2.3,0,Math.sin(a)*2.3,-a+Math.PI/2))}
 for(let i=0;i<3;i++){const a=i*2.1+1.2;g.add(prop(i%2?'d_rubble_half':'d_sword_shield_broken',i%2?.2:.4,Math.cos(a)*1.6,i%2?0:.25,Math.sin(a)*1.6,a))}
 g.traverse(o=>{if(o.isMesh&&o!==disc){o.castShadow=true}});g.userData={fl};return g}
function makeCamps(){G.camps=[];const base=Math.random()*6.28;for(let i=0;i<4;i++){const a=base+i*Math.PI/2+rnd(-.35,.35),r=i===3?rnd(25,28):rnd(22,26);let spot=null;
  for(let t=0;t<300&&!spot;t++){const w=1+t/100,aa=a+rnd(-.3,.3)*w,rr=r+rnd(-2,2)*w,X=Math.floor(CC.x+Math.cos(aa)*rr),Z=Math.floor(CC.z+Math.sin(aa)*rr);if(X<4||Z<4||X>GW-5||Z>GH-5||d2(X+.5,Z+.5,CC.x,CC.z)<(i===3?23:20))continue;let free=0;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const j=idx(X+dx,Z+dz);if(block[j]===0&&D[j]<1e8)free++}if(free>=(t<200?19:15)&&!G.camps.some(o=>d2(o.x,o.z,X+.5,Z+.5)<9))spot={x:X+.5,z:Z+.5}}
  if(!spot)continue;const c={n:CAMPN[i],x:spot.x,z:spot.z,elite:i===3,state:'live',back:0,aggro:false,calm:0,vis:campVis(i===3)};c.vis.position.set(c.x,0,c.z);scene.add(c.vis);G.camps.push(c);fillCamp(c)}}
function fillCamp(c){const L=c.elite?[[CLORD,'brute'],[null,'warrior'],[null,'warrior'],[null,'mage'],[null,'archer'],[null,'rogue']]:[[CLEAD,'warrior'],[null,'warrior'],[null,'warrior'],[null,'archer'],[null,'rogue']];
 L.forEach(([def,k],i)=>{const a=i?i*6.28/(L.length-1):0,r=i?1.5:0;const e=spawnE(k,c.x+Math.cos(a)*r,c.z+Math.sin(a)*r,null,{def,hm:c.elite?2.8:2.2,camp:c});e.face=rnd(0,6)})
 c.state='live';c.aggro=false;c.vis.userData.fl.visible=true}
function campAI(e,dt,sp){const c=e.camp,h=G.hero,hd=h.dead?99:d2(e.x,e.z,h.x,h.z),inCamp=!h.dead&&d2(h.x,h.z,c.x,c.z)<(c.aggro?10:6.5);
 if(inCamp){if(!c.aggro){c.aggro=true;sfx('horn')}c.calm=0;const reach=e.def.rng||e.r+(e.def.slam?1:.7);
  if(hd<reach){e.face+=angD(Math.atan2(h.x-e.x,h.z-e.z),e.face)*Math.min(1,dt*8);eAttack(e,'h');if(e.atkT<0)e.an.play('Idle_Combat');return}
  chaseMove(e,h.x,h.z,sp*1.15,dt);walkAnim(e,sp);return}
 if(c.aggro){c.calm+=dt;if(c.calm>3)c.aggro=false}
 const dh=d2(e.x,e.z,e.hx,e.hz);if(dh>.35){chaseMove(e,e.hx,e.hz,sp,dt);walkAnim(e,sp)}else e.an.play('Idle_Combat');
 if(!c.aggro)e.hp=Math.min(e.mx,e.hp+e.mx*.12*dt)}
function campKill(e){const c=e.camp;if(G.en.some(o=>o.camp===c&&!o.dead))return;c.state='clear';c.back=G.night+3;c.aggro=false;c.vis.userData.fl.visible=false;
 const g=c.elite?150:80;G.gold+=g;hitstop(.2);shake(.25);ring(c.x,c.z,3,0xffd060,.8);burst(c.x,.6,c.z,0xffd060,30,3,.8);
 banner(`${c.n} temizlendi`,`+${g} altın. ${c.elite?'Nadir':'Kalıcı'} bir güç seç.`);later(1.4,()=>openBoons(c.elite,c.n))}
function campsDawn(){for(const c of G.camps)if(c.state==='clear'&&G.night>=c.back){fillCamp(c);msg(`${c.n} yeniden doldu, yaratıkları daha güçlü.`,3)}}
function campHint(){if(META.tutC)return;const h=G.hero;for(const c of G.camps)if(c.state==='live'&&d2(h.x,h.z,c.x,c.z)<10){META.tutC=1;saveMeta();msg(`${c.n}: içindeki yaratıkları kesersen kalıcı bir güç kazanırsın. Kolay değil.`,5);break}}
function step(dt){if(G.dirty)flow();
 if(G.phase==='day'){G.t-=dt;if(G.t<=0)startNight()}
 else{G.nt+=dt;while(G.queue.length&&G.queue[0].t<=G.nt){const q=G.queue.shift(),p=G.plan.pts[q.p]||G.plan.pts[0];spawnE(q.k,p.x,p.z,q.boss)}if(!G.queue.length&&!G.en.some(e=>!e.dead&&!e.camp)&&G.nt>8){dawn();return}}
 G.dark+=((G.phase==='night'?1:G.t<6?.5:0)-G.dark)*Math.min(1,dt*.8);
 for(let i=G.timed.length-1;i>=0;i--){const t=G.timed[i];t.t-=dt;if(t.t<=0){G.timed.splice(i,1);t.f()}}
 heroUpd(G.hero,dt);coinUpd(dt);campHint();
 for(const e of G.en)eUpd(e,dt);sepE();
 for(const b of G.blds.slice())towerUpd(b,dt);castleUpd(dt);projUpd(dt);
 for(let i=G.en.length-1;i>=0;i--){const e=G.en[i];if(!e.dead&&e.hp<=0)killE(e);if(e.dead&&e.dt>3.2){scene.remove(e.hold);G.en.splice(i,1)}}}
