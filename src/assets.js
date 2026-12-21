/* ===== modeller, animasyon, görsel parçalar ===== */
const AS={},CLIPS={k:{},s:{}};
const ALIST=['knight','sk_minion','sk_warrior','sk_rogue','sk_mage','w_blade','w_axe','w_crossbow','w_staff','w_shield_large_a','w_xbow2','d_pillar_decorated','d_column','d_torch_lit','d_torch_mounted','d_banner_red','d_banner_patternA_red','d_chest_gold','d_coin_stack_large','d_candle_triple','d_barrier','d_rubble_half','d_barrel_large','d_crates_stacked','d_sword_shield_broken','d_table_small_decorated_A','d_floor_foundation_allsides','d_wall_half','d_box_stacked'];
/* sayfa kuralı data: adreslerini fetch ile okutmuyor: tamponu burada çözüp bellekte GLB kur */
async function glbFrom(url){const j=await (await fetch(url)).json(),b=j.buffers[0],bin=Uint8Array.from(atob(b.uri.slice(b.uri.indexOf(',')+1)),c=>c.charCodeAt(0));delete b.uri;
 const js=new TextEncoder().encode(JSON.stringify(j)),jl=(js.length+3)&~3,bl=(bin.length+3)&~3,out=new Uint8Array(12+8+jl+8+bl),dv=new DataView(out.buffer);
 dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.length,true);dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);out.fill(32,20,20+jl);out.set(js,20);
 dv.setUint32(20+jl,bl,true);dv.setUint32(24+jl,0x004E4942,true);out.set(bin,28+jl);return out.buffer}
async function loadAssets(onp){const L=new GLTFLoader();let n=0;
 await Promise.all(ALIST.map(async f=>{const g=await L.parseAsync(await glbFrom('assets/'+f+'.json'),'');AS[f]=g;g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material&&o.material.map)o.material.map.anisotropy=4}});onp(++n/ALIST.length)}));
 for(const a of AS.knight.animations)CLIPS.k[a.name]=a;for(const a of AS.sk_minion.animations)CLIPS.s[a.name]=a;
 for(const k of['knight','sk_minion','sk_warrior','sk_rogue','sk_mage'])mergeSkinned(AS[k].scene)}

/* bir karakterin parçalarını tek çizime indir */
function mergeSkinned(root){const parts=[];root.traverse(o=>{if(o.isSkinnedMesh)parts.push(o)});if(parts.length<2)return;
 const sk=parts[0].skeleton,groups=new Map();
 for(const p of parts){const k=p.material.uuid;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p)}
 for(const [,ps] of groups){const geos=ps.map(p=>{const g=new THREE.BufferGeometry(),s=p.geometry,map=p.skeleton.bones.map(b=>sk.bones.indexOf(b));
   g.setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:s.attributes.position.count*3},(_, i)=>s.attributes.position.getComponent(Math.floor(i/3),i%3)),3));
   g.setAttribute('normal',new THREE.Float32BufferAttribute(Array.from({length:s.attributes.normal.count*3},(_, i)=>s.attributes.normal.getComponent(Math.floor(i/3),i%3)),3));
   if(s.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(Array.from({length:s.attributes.uv.count*2},(_, i)=>s.attributes.uv.getComponent(Math.floor(i/2),i%2)),2));
   const si=s.attributes.skinIndex,sw=s.attributes.skinWeight,ia=new Uint16Array(si.count*4),wa=new Float32Array(sw.count*4);for(let i=0;i<si.count;i++)for(let c=0;c<4;c++){ia[i*4+c]=Math.max(0,map[si.getComponent(i,c)]);wa[i*4+c]=sw.getComponent(i,c)}
   g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(ia,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(wa,4));if(s.index)g.setIndex(Array.from(s.index.array));return g});
  if(!geos.every(g=>!!g.attributes.uv===!!geos[0].attributes.uv))continue;
  const mg=mergeGeometries(geos,false);if(!mg)continue;const m=new THREE.SkinnedMesh(mg,ps[0].material);m.name='merged';m.castShadow=true;m.receiveShadow=true;
  ps[0].parent.add(m);m.bind(sk,ps[0].bindMatrix);mg.computeBoundingSphere();mg.boundingSphere.radius*=1.6;for(const p of ps)p.parent.remove(p)}}

/* animasyon denetimi */
class Anim{constructor(root,clips){this.m=new THREE.AnimationMixer(root);this.c=clips;this.a={};this.cur=null;this.name=''}
 act(n){return this.a[n]||(this.c[n]?(this.a[n]=this.m.clipAction(this.c[n])):null)}
 play(n,{once=false,fade=.12,ts=1,restart=false}={}){const a=this.act(n);if(!a)return null;a.timeScale=ts;if(this.cur===a&&!restart&&!once)return a;
  a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=once;a.setEffectiveWeight(1);if(this.cur&&this.cur!==a){this.cur.fadeOut(fade);a.fadeIn(fade)}a.play();this.cur=a;this.name=n;return a}
 dur(n){return this.c[n]?this.c[n].duration:1}}

function bone(root,n){return root.getObjectByName(n)}
function makeChar(model,s,clips,opt={}){const root=SkeletonUtils.clone(AS[model].scene),hold=new THREE.Group();hold.add(root);root.scale.setScalar(s);const mats=[];
 root.traverse(o=>{if(o.isSkinnedMesh){o.material=o.material.clone();mats.push(o.material);o.frustumCulled=false}});
 if(opt.w){const w=AS[opt.w].scene.clone();const b=bone(root,'handslotr');if(b)b.add(w)}
 if(opt.wl){const w=AS[opt.wl].scene.clone();const b=bone(root,'handslotl');if(b)b.add(w)}
 if(opt.tint)for(const m of mats)m.color.set(opt.tint);
 if(opt.glow)for(const m of mats){m.emissive.set(opt.glow);m.emissiveIntensity=.25;m.userData.base=.25}
 const an=new Anim(root,clips);return{hold,root,mats,an}}

/* parlama spritelar */
const GLOWT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);return t})();
function glowSp(col,s=1){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOWT,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);m.userData.glow=1;m.userData.base=s;return m}
function prop(n,s,x=0,y=0,z=0,ry=0){const o=AS[n].scene.clone();o.scale.setScalar(s);o.position.set(x,y,z);o.rotation.y=ry;return o}

/* yapı görünümleri (kare merkezine göre) */
function bldVis(t,lv=1){const g=new THREE.Group(),h=1+.12*(lv-1),base=()=>{const f=prop('d_floor_foundation_allsides',.42);f.scale.y=.2;g.add(f)};let head=null,fl=null;
 switch(t){
 case'wall':{const f=prop('d_floor_foundation_allsides',.455);f.scale.y=.42*h;g.add(f);const b=prop('d_barrier',.25,0,.84*h,0);g.add(b);if(lv>=3)g.add(prop('d_torch_mounted',.55,0,.5,.47));break}
 case'archer':{base();const p=prop('d_pillar_decorated',.3,0,.4,0);p.scale.y=.3*h;g.add(p);head=new THREE.Group();head.position.y=.4+1.2*h;head.add(prop('w_xbow2',.6,0,.05,0));g.add(head);if(lv>=2)g.add(prop('d_banner_patternA_red',.22,0,.35,-.08));break}
 case'fire':{base();const c=prop('d_column',.85,0,.4,0);c.scale.y=.85*h;g.add(c);const tl=prop('d_torch_lit',1.5,0,.4+1.2*h+.55,0);g.add(tl);fl=glowSp(0xff7a20,1.6);fl.position.y=.4+1.2*h+.9;g.add(fl);break}
 case'storm':{base();const p=prop('d_pillar_decorated',.27,0,.4,0);p.scale.y=.3*h;g.add(p);head=new THREE.Mesh(new THREE.OctahedronGeometry(.2),new THREE.MeshStandardMaterial({color:0x8a6aff,emissive:0x8a60ff,emissiveIntensity:1.6,roughness:.3}));head.scale.y=1.6;head.position.y=.4+1.2*h+.35;g.add(head);fl=glowSp(0xa080ff,1.3);fl.position.y=head.position.y;g.add(fl);break}
 case'spirit':{base();for(let i=0;i<3;i++){const a=i*2.1;g.add(prop('d_candle_triple',.55,Math.cos(a)*.3,.4,Math.sin(a)*.3,a))}head=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),new THREE.MeshStandardMaterial({color:0x40ffa0,emissive:0x30ff90,emissiveIntensity:1.5}));head.position.y=1+.2*(lv-1);g.add(head);fl=glowSp(0x40ffa0,1.4);fl.position.y=head.position.y;g.add(fl);break}
 case'mine':{g.add(prop('d_chest_gold',.42,0,0,.08));g.add(prop('d_coin_stack_large',.28,-.28,0,-.28,.6));if(lv>=2)g.add(prop('d_coin_stack_large',.24,.3,0,-.3,1.8));if(lv>=3)g.add(prop('d_barrel_large',.22,.32,0,.32));fl=glowSp(0xffc040,.9);fl.position.y=.45;g.add(fl);break}
 case'brazier':{const c=prop('d_column',.6,0,0,0);g.add(c);g.add(prop('d_torch_lit',1.25,0,.84+.48,0));fl=glowSp(0xff8a30,1.8);fl.position.y=1.55;g.add(fl);break}
 case'altar':{g.add(prop('d_table_small_decorated_A',.62,0,0,0));g.add(prop('d_candle_triple',.5,.25,.6,.2));fl=glowSp(0xff3040,1.2);fl.position.y=.8;g.add(fl);break}
 }
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});g.userData={head,fl};return g}
function siteVis(){const g=new THREE.Group(),W=new THREE.MeshLambertMaterial({color:0x6a4a2a});const pole=new THREE.CylinderGeometry(.035,.035,1.1,5);for(const [x,z] of[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]]){const m=new THREE.Mesh(pole,W);m.position.set(x,.55,z);m.castShadow=true;g.add(m)}
 const bar=new THREE.BoxGeometry(.9,.05,.05);for(const [y,z,r] of[[.7,-.4,0],[.7,.4,0],[.35,0,1]]){const m=new THREE.Mesh(bar,W);m.position.set(0,y,z);if(r){m.rotation.y=Math.PI/2;m.position.x=-.4}g.add(m)}g.add(prop('d_crates_stacked',.25,.15,0,.12));g.add(prop('d_box_stacked',.12,-.2,0,-.15));return g}

/* kale */
function castleVis(){const g=new THREE.Group();const b=prop('d_floor_foundation_allsides',1);b.scale.set(1.38,.45,1.38);g.add(b);
 for(let i=0;i<4;i++){const a=i*Math.PI/2;for(let k=0;k<4;k++){const s=-1.12+k*.75;const w=prop('d_wall_half',.375);w.position.set(Math.sin(a)*1.38+Math.cos(a)*s-Math.cos(a)*.37,.88,Math.cos(a)*1.38-Math.sin(a)*s+Math.sin(a)*.37);w.rotation.y=a;if(k<3)g.add(w)}}
 for(const [x,z] of[[-1.35,-1.35],[1.35,-1.35],[-1.35,1.35],[1.35,1.35]]){const p=prop('d_pillar_decorated',.5,x,.88,z);p.scale.y=.62;g.add(p)}
 const k=prop('d_floor_foundation_allsides',1,0,.88,0);k.scale.set(.62,1.05,.62);g.add(k);const kt=prop('d_pillar_decorated',.42,0,2.98,0);kt.scale.y=.4;g.add(kt);
 for(const [x,z,r] of[[0,1.5,0],[1.5,0,Math.PI/2],[-1.5,0,-Math.PI/2],[0,-1.5,Math.PI]]){const bn=prop('d_banner_red',.33,x*1.02,.95,z*1.02,r);g.add(bn)}
 for(const [x,z,r] of[[.7,1.52,0],[-.7,1.52,0],[1.52,.7,Math.PI/2],[-1.52,-.7,-Math.PI/2]]){const t=prop('d_torch_mounted',.6,x,1.55,z,r);g.add(t);const f=glowSp(0xff9a40,.9);f.position.set(x*1.03,1.95,z*1.03);g.add(f)}
 const top=glowSp(0xff6a20,1.6);top.position.y=4.4;g.add(top);const tt=prop('d_torch_lit',1.1,0,4.15,0);g.add(tt);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return g}
