/* ===== arayüz, kontroller, çizim döngüsü ===== */
let scr='menu',ghost=null,placing=null,muted=false,ready=false;
const isTouch=matchMedia('(pointer:coarse)').matches;

/* ---------- ses ---------- */
let AC=null,MG=null;const lastS={};
function ensureAudio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=.5;MG.connect(AC.destination);amb()}catch(e){}}
function tone(f,t,type='sine',v=.2,f2=null,delay=0){const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+t);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+t);o.connect(g);g.connect(MG);o.start(s);o.stop(s+t+.02)}
let NB=null;function noise(t,v=.2,fq=1200,delay=0,q=1,type='bandpass'){if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),st=AC.currentTime+delay;s.buffer=NB;s.playbackRate.value=.8+Math.random()*.4;f.type=type;f.frequency.value=fq;f.Q.value=q;g.gain.setValueAtTime(v,st);g.gain.exponentialRampToValueAtTime(.001,st+t);s.connect(f);f.connect(g);g.connect(MG);s.start(st);s.stop(st+t+.02)}
function sfx(k,v=1,var_=0){if(!AC||muted)return;const n=performance.now();if(lastS[k]&&n-lastS[k]<45)return;lastS[k]=n;const r=.9+Math.random()*.2;
 switch(k){case'bow':noise(.12,.12*v,2500,0,2);break;case'swish':noise(.16,.16*v,900*r,0,1.2);noise(.1,.08*v,2600*r,.03,2);break;
 case'hit':/* ete gömülen çelik: tok gövde + kemik çatırtısı + çınlama */tone(120*r,.12,'sine',.32*v,50);noise(.07,.35*v,700*r,0,.9);noise(.05,.22*v,3200*r,.005,3);tone(1900*r+var_*300,.09,'triangle',.035*v,1500);if(var_===2){tone(70,.22,'sine',.3*v,35);noise(.18,.2*v,300,0,.7)}break;
 case'crit':tone(2400,.18,'triangle',.07,1800);tone(3100,.14,'sine',.04,null,.02);break;
 case'bones':noise(.06,.18*v,2200*r,0,4);noise(.06,.14*v,1600*r,.06,4);noise(.08,.12*v,1100*r,.13,3);break;
 case'hurt':tone(160*r,.15,'sawtooth',.1,90);noise(.1,.2,500);break;case'hitw':noise(.08,.12*v,900,0,1.5);tone(300,.05,'square',.03*v);break;
 case'boom':noise(.5,.4*v,180,0,.7);tone(70,.4,'sine',.25*v,35);break;case'fire':noise(.25,.15*v,700);break;
 case'zap':noise(.15,.18*v,4000,0,3);tone(900,.12,'sawtooth',.05*v,300);break;case'build':tone(330,.12,'triangle',.15);tone(495,.18,'triangle',.12,null,.1);break;
 case'hammer':tone(800*r,.05,'square',.05*v);noise(.05,.1*v,3000);break;case'crash':noise(.5,.3,400,0,.8);tone(90,.3,'sine',.2,40);break;
 case'horn':tone(110,1.4,'sawtooth',.12,98);tone(165,1.4,'sawtooth',.06,147);break;case'dawn':[262,330,392,523].forEach((f,i)=>tone(f,.6,'triangle',.08,null,i*.12));break;
 case'boss':tone(55,2,'sawtooth',.2,40);noise(1.5,.2,150);break;case'die':tone(300,.6,'sawtooth',.1,60);break;case'lvl':[523,659,784].forEach((f,i)=>tone(f,.3,'triangle',.1,null,i*.08));break;
 case'ab':noise(.5,.2,1200,0,.8);tone(220,.4,'sawtooth',.05,440);break;case'ui':tone(660,.06,'triangle',.08);break;case'coin':tone(1200,.08,'triangle',.08);tone(1600,.1,'triangle',.06,null,.05);break;}}
function amb(){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();const b=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.995+(Math.random()*2-1)*.05;d[i]=l}s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=500;g.gain.value=.35;s.connect(f);f.connect(g);g.connect(MG);s.start()}

/* ---------- mesajlar, hasar sayıları ---------- */
let msgT=0;function msg(t,s=2.5){$('msg').textContent=t;$('msg').classList.add('on');msgT=s}
const FL=[],FPOOL=[];
function floatTxt(t,x,y,z,c){if(FL.length>40)return;const el=FPOOL.pop()||document.createElement('div');el.className='fl '+(c||'');el.textContent=t;el.style.opacity=1;if(!el.parentNode)$('floats').appendChild(el);el.style.display='';FL.push({el,p:new THREE.Vector3(x,y,z),t:c==='c'?1:.8,T:c==='c'?1:.8,vx:rnd(-.6,.6),pop:c==='c'||c==='w'})}
const _p=new THREE.Vector3();
function floatUpd(dt){for(let i=FL.length-1;i>=0;i--){const f=FL[i];f.t-=dt;const k=1-f.t/f.T;f.p.y+=dt*(1.6-k*1.6);f.p.x+=f.vx*dt*.4;_p.copy(f.p).project(cam);const sc=f.pop?(k<.12?1.6-k*5:1):1;
  f.el.style.transform=`translate(${(_p.x*.5+.5)*innerWidth}px,${(-_p.y*.5+.5)*innerHeight}px) translate(-50%,-50%) scale(${sc})`;f.el.style.opacity=Math.min(1,f.t*3);if(f.t<=0){f.el.style.display='none';FPOOL.push(f.el);FL.splice(i,1)}}}
let banT=0;function banner(t,s){$('ban').innerHTML=`<div><b>${t}</b><small>${s}</small></div>`;$('ban').classList.add('on');banT=4;sfx('lvl')}

/* ---------- portreler ---------- */
let PR=null,PS=null,PC=null,PK=null;
function portrait(canvas,o,locked){if(!PR){PR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});PR.setSize(160,160);PR.toneMapping=THREE.ACESFilmicToneMapping;PS=new THREE.Scene();PS.add(new THREE.HemisphereLight(0xd0c0b0,0x302020,2));const dl=new THREE.DirectionalLight(0xffe0c0,3);dl.position.set(2,3,3);PS.add(dl);PC=new THREE.PerspectiveCamera(28,1,.1,20)}
 let m;if(o==='hero'){if(!PK){PK=makeChar('knight',.46,CLIPS.k);PK.an.play('Idle');PK.an.m.update(.4)}m=PK.hold;PC.position.set(.75,1.05,1.6);PC.lookAt(0,.82,0);m.rotation.y=.4}
 else{m=bldVis(o,1);PC.position.set(1.9,2.1,2.9);PC.lookAt(0,.65,0);m.rotation.y=.3}
 PS.add(m);PS.overrideMaterial=locked?new THREE.MeshBasicMaterial({color:0x0a0810}):null;PR.render(PS,PC);PS.remove(m);
 const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(PR.domElement,0,0,canvas.width,canvas.height)}

/* ---------- mini harita ---------- */
let miniBase=null;
function buildMini(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#2a2a26';g.fillRect(0,0,128,128);const s=2;for(let z=0;z<GH;z++)for(let x=0;x<GW;x++){if(block[idx(x,z)]===1){g.fillStyle='#151814';g.fillRect(x*s,z*s,s,s)}}g.fillStyle='#8a7060';g.fillRect(31*s,31*s,3*s,3*s);miniBase=c}
function drawMap(c,big){const g=c.getContext('2d'),s=c.width/GW;if(!miniBase)return;g.imageSmoothingEnabled=false;g.drawImage(miniBase,0,0,c.width,c.height);const R=big?2.5:1;
 for(const p of G.props){g.fillStyle=p.t==='chest'?'#ffd040':'#8a6a40';const k=p.t==='chest'?(big?3:1):1;g.fillRect(p.x*s-(k-1)*s/2,p.z*s-(k-1)*s/2,s*k,s*k)}
 for(const b of G.blds){g.fillStyle=b.done?'#c0a070':'#6a5a40';g.fillRect(b.x*s,b.z*s,s,s)}
 for(const cp of G.camps){const live=cp.state==='live';g.fillStyle=live?(cp.elite?'#ff9020':'#e03020'):'#555';g.strokeStyle='#000';g.lineWidth=1;g.beginPath();g.arc(cp.x*s,cp.z*s,(big?20:4)*(cp.elite?1.3:1),0,7);g.fill();g.stroke()}
 if(G.plan)for(const p of G.plan.pts){g.fillStyle=G.phase==='night'?'#c060ff':'#8a40c0';g.beginPath();g.arc(p.x*s,p.z*s,big?16:4,0,7);g.fill()}
 g.fillStyle='#ff3030';for(const e of G.en)if(!e.dead&&!e.camp){const k=(e.boss?5:2)*(big?3:1);g.fillRect(e.x*s-k/2,e.z*s-k/2,k,k)}
 const h=G.hero;if(!h.dead){g.fillStyle='#ffffff';g.strokeStyle='#000';g.lineWidth=big?3:1;g.beginPath();g.arc(h.x*s,h.z*s,big?15:2.5,0,7);g.fill();g.stroke()}
 if(!big){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;g.beginPath();g.arc(camT.x*s,camT.z*s,VIEW*2.2,0,7);g.stroke()}}
function drawMini(){drawMap($('mini'),false)}
/* büyük harita: mini haritaya dokununca açılır, oyun durur */
let bigOpen=false,bigWasPaused=false;
function openBig(){if(!G||G.over||bigOpen)return;bigOpen=true;bigWasPaused=G.paused;G.paused=true;closeBuild();drawMap($('bigc'),true);$('big').classList.remove('hide');sfx('ui')}
function closeBig(){if(!bigOpen)return;bigOpen=false;$('big').classList.add('hide');if(G&&!bigWasPaused)G.paused=false}
$('mini').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();openBig()});
$('big').addEventListener('pointerdown',e=>{e.preventDefault();closeBig()});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='m'||k==='tab'){e.preventDefault();bigOpen?closeBig():openBig()}else if(k==='escape'&&bigOpen){closeBig();e.stopImmediatePropagation()}},true);

/* ---------- kontroller ---------- */
const keys={};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(keys[k])return;keys[k]=1;if(!G)return;if(k===' '){e.preventDefault();inp.jump=true}if(k==='j'){if(placing)confirmPlace();else{inp.atk=true;inp.atkP=true}}if(k==='shift'||k==='k')inp.dodge=true;if(k==='q'||k==='l')inp.ab=true;if(k==='e'||k==='b')$('bbuild').click();if(k==='enter'&&placing)confirmPlace();if(k==='escape')pauseMenu()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=0;if(k==='j')inp.atk=false});
const pad={x:0,y:0,id:null};
(()=>{const el=$('dpad');const upd=e=>{const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let x=(e.clientX-cx)/(r.width*.32),y=(e.clientY-cy)/(r.height*.32);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}if(l<.22){x=0;y=0}pad.x=x;pad.y=y;$('knob').style.transform=`translate(${x*r.width*.26}px,${y*r.height*.26}px)`;
  el.classList.toggle('u',y<-.4);el.classList.toggle('d',y>.4);el.classList.toggle('l',x<-.4);el.classList.toggle('r',x>.4)};
 el.addEventListener('pointerdown',e=>{ensureAudio();pad.id=e.pointerId;el.setPointerCapture(e.pointerId);upd(e);e.preventDefault()});
 el.addEventListener('pointermove',e=>{if(e.pointerId===pad.id)upd(e)});
 const end=e=>{if(e.pointerId!==pad.id)return;pad.id=null;pad.x=pad.y=0;$('knob').style.transform='';el.className=''};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)})();
(()=>{const b=$('batk');b.addEventListener('pointerdown',e=>{ensureAudio();e.preventDefault();if(placing){confirmPlace();return}inp.atk=true;inp.atkP=true;b.classList.add('on')});const off=()=>{inp.atk=false;b.classList.remove('on')};b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)})();
$('bdg').addEventListener('pointerdown',e=>{ensureAudio();e.preventDefault();if(G&&!G.over)inp.dodge=true});
$('bab').addEventListener('pointerdown',e=>{ensureAudio();e.preventDefault();if(!G||G.over)return;if(G.hero.dead){msg('Şövalye yeniden kalkmayı bekliyor.');return}inp.ab=true});
$('bbuild').addEventListener('click',()=>{ensureAudio();sfx('ui');if(placing){endPlace();return}$('bmenu').classList.contains('hide')?openBuild():closeBuild()});
/* yakınlaştırma */
const ptrs=new Map();let pinch0=0,view0=VIEW;
/* fare: sol tık saldırı (imlece döner), sağ tık Kasırga; inşa modunda sol tık Kur, sağ tık vazgeç */
const _ray=new THREE.Raycaster(),_pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),_v2=new THREE.Vector2(),_hit=new THREE.Vector3();
function mouseGround(e){_v2.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);_ray.setFromCamera(_v2,cam);return _ray.ray.intersectPlane(_pl,_hit)?{x:_hit.x,z:_hit.z}:null}
let menuWas=false;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('mousedown',e=>{if(scr!=='game'||!G||G.over||G.paused)return;ensureAudio();const menuOpen=menuWas;menuWas=false;
 if(e.button===0){if(menuOpen)return;if(placing){confirmPlace();return}inp.aim=mouseGround(e);inp.atk=true;inp.atkP=true}
 else if(e.button===2){if(placing){endPlace();msg('İnşa iptal.',1);return}if(G.hero.dead)return;inp.ab=true}});
addEventListener('mouseup',e=>{if(e.button===0&&!keys.j)inp.atk=false});
cv.addEventListener('mousemove',e=>{if(inp.atk&&e.buttons&1)inp.aim=mouseGround(e)});
cv.addEventListener('pointerdown',e=>{ptrs.set(e.pointerId,e);if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch0=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);view0=VIEW}menuWas=!$('bmenu').classList.contains('hide');closeBuild()});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,e);if(ptrs.size===2&&pinch0){const [a,b]=[...ptrs.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);VIEW=clamp(view0*pinch0/d,4,10);resize()}});
const pend=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch0=0};cv.addEventListener('pointerup',pend);cv.addEventListener('pointercancel',pend);
cv.addEventListener('wheel',e=>{VIEW=clamp(VIEW*(e.deltaY>0?1.1:.9),4,10);resize()},{passive:true});
function readInput(){let sx=pad.x,sy=-pad.y;if(keys.arrowup||keys.w)sy+=1;if(keys.arrowdown||keys.s)sy-=1;if(keys.arrowleft||keys.a)sx-=1;if(keys.arrowright||keys.d)sx+=1;const l=Math.hypot(sx,sy);if(l>1){sx/=l;sy/=l}
 inp.x=(sx-sy)/Math.SQRT2;inp.z=(-sx-sy)/Math.SQRT2}

/* ---------- inşa menüsü ---------- */
function nearBld(){const h=G.hero;let best=null,bd=1.7;for(const b of G.blds){const d=d2(h.x,h.z,b.x+.5,b.z+.5);if(d<bd){bd=d;best=b}}return best}
const BPC={};
function openBuild(){if(!G||G.hero.dead){msg('Şövalye yokken inşa edemezsin.');return}const b=nearBld();let h='';
 if(b){const T=BT[b.t];h+=`<div class="bsel"><b>${T.n}${b.done?' · '+b.lv+'. seviye':' · yapılıyor'}</b><span>${Math.ceil(b.hp)}/${Math.ceil(b.mx)} can</span><div>${b.done&&b.lv<3?`<button id="bup" ${G.gold<upCost(b)?'disabled':''}>Yükselt <i>${upCost(b)}</i></button>`:''}<button id="bsell">Yık <i>+${Math.round(sellVal(b))}</i></button></div></div>`}
 h+='<div class="blist">'+BORDER.map(t=>{const T=BT[t],ok=G.unl[t],c=costOf(t);return`<button data-t="${t}" class="${ok?'':'lock'}" ${ok?'':'disabled'}><canvas width="64" height="64"></canvas><b>${T.n}</b><i>${ok?c:'Kilitli'}</i></button>`}).join('')+'</div><p class="bhint" id="bhint">Bir yapı seç. Şövalyenin önündeki kareye kurulur.</p>';
 $('msg').classList.remove('on');msgT=0;const m=$('bmenu');m.innerHTML=h;m.classList.remove('hide');
 m.querySelectorAll('.blist button').forEach(el=>{const t=el.dataset.t,cvs=el.querySelector('canvas'),key=t+(G.unl[t]?1:0);if(BPC[key])cvs.getContext('2d').drawImage(BPC[key],0,0);else{portrait(cvs,t,!G.unl[t]);const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').drawImage(cvs,0,0);BPC[key]=c}
  el.onpointerenter=()=>$('bhint').textContent=BT[t].d+(G.unl[t]?'':' Şafak seçimlerinde açılır.');el.onclick=()=>{if(G.gold<costOf(t)){$('bhint').textContent=`${BT[t].n} için ${costOf(t)} altın gerekiyor.`;return}startPlace(t)}});
 if($('bup'))$('bup').onclick=()=>{if(startUpgrade(b)){msg('Yükseltme başladı. Şövalye yanında durup bitirsin.',2.5);closeBuild()}};
 if(b)$('bsell').onclick=()=>{if($('bsell').dataset.ok){sellBld(b);sfx('coin');closeBuild()}else{$('bsell').dataset.ok=1;$('bsell').innerHTML='Emin misin? <i>Yık</i>'}}}
function closeBuild(){$('bmenu').classList.add('hide')}
const GHM={ok:new THREE.MeshBasicMaterial({color:0x60ff80,transparent:true,opacity:.45,depthWrite:false}),no:new THREE.MeshBasicMaterial({color:0xff4040,transparent:true,opacity:.45,depthWrite:false})};
const TILEG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function startPlace(t){closeBuild();placing=t;wallA=null;ghost=new THREE.Group();const v=bldVis(t,1),ms=[];v.traverse(o=>{if(o.isMesh){o.material=GHM.ok;o.castShadow=false;ms.push(o)}if(o.isSprite)o.visible=false});const pl=new THREE.Mesh(TILEG,GHM.ok);pl.position.y=.03;ms.push(pl);ghost.add(v,pl);ghost.userData={ms};scene.add(ghost);document.body.classList.add('placing');$('batk').querySelector('span').textContent='Kur';$('bbuild').querySelector('span').textContent='Bitti';msg(t==='wall'?'Duvar: başlangıç karesinde Kur\'a bas, yürü, bitişte yine Kur\'a bas.':`${BT[t].n}: yürüyerek yer seç, Kur'a bas.`,4)}
function endPlace(){placing=null;wallA=null;for(const g of WG)g.visible=false;if(ghost)scene.remove(ghost);ghost=null;document.body.classList.remove('placing');$('batk').querySelector('span').textContent='Saldır';$('bbuild').querySelector('span').textContent='İnşa'}
function ghostTile(){const h=G.hero,a=Math.round(h.face/(Math.PI/4))*(Math.PI/4);return[Math.floor(h.x+Math.sin(a)*1.25),Math.floor(h.z+Math.cos(a)*1.25)]}
/* duvar: ilk Kur başlangıcı işaretler, şövalye yürüdükçe duvar uzar, ikinci Kur iskeleleri kurar */
let wallA=null;const WG=[];
function wallLine(){const [x1,z1]=ghostTile(),[x0,z0]=wallA,dx=Math.abs(x1-x0),dz=Math.abs(z1-z0),sx=Math.sign(x1-x0),sz=Math.sign(z1-z0);const out=[[x0,z0]];let i=0,j=0;
 /* dört yönlü adım: çapraz boşluk kalmaz, düşman köşeden sızamaz */
 while((i<dx||j<dz)&&out.length<24){if(j>=dz||(i<dx&&(i+.5)/dx<(j+.5)/dz))i++;else j++;out.push([x0+sx*i,z0+sz*j])}return out}
function wallPlan(){const L=wallLine(),c=costOf('wall');let g=G.gold;return L.map(([x,z])=>{const ok=canPlace(x,z)&&g>=c;if(ok)g-=c;return{x,z,ok}})}
function wallGhost(i){if(!WG[i]){const g=new THREE.Group(),v=bldVis('wall',1),ms=[];v.traverse(o=>{if(o.isMesh){o.material=GHM.ok;o.castShadow=false;ms.push(o)}});g.add(v);g.userData={ms};scene.add(g);WG[i]=g}return WG[i]}
function confirmPlace(){if(!placing||G.hero.dead)return;
 if(placing==='wall'){if(!wallA){const [x,z]=ghostTile();if(!canPlace(x,z)){msg('Buradan başlanmaz.',1.2);return}wallA=[x,z];if(ghost)ghost.visible=false;$('batk').querySelector('span').textContent='Bitir';msg('Yürü, duvar uzasın. Bitirmek için yine Kur\'a bas.',3);sfx('ui');return}
  const P=wallPlan().filter(p=>p.ok);if(!P.length){msg(G.gold<costOf('wall')?`Yetmiyor: ${costOf('wall')} altın gerekiyor.`:'Buraya kurulmaz.',1.5);return}
  for(const p of P){G.gold-=costOf('wall');placeSite('wall',p.x,p.z)}sfx('hammer');endPlace();msg(`${P.length} duvar iskelesi kuruldu. Boyunca yürü, şövalye örsün.`,3);return}
 const [x,z]=ghostTile(),c=costOf(placing);if(!canPlace(x,z)){msg('Buraya kurulmaz.',1.2);return}if(G.gold<c){msg(`Yetmiyor: ${c} altın gerekiyor.`,1.5);return}G.gold-=c;placeSite(placing,x,z);sfx('hammer');endPlace();msg('İskele kuruldu. Yanında dur, şövalye inşa etsin.',2.5)}

/* ---------- lütuf seçimi ---------- */
function openBoons(rare,src){G.paused=true;let ch=[];
 if(rare){const pool=RARE.filter(b=>!G.took.includes(b.k));ch=pool.sort(()=>Math.random()-.5).slice(0,3)}
 else{const pool=BOONS.filter(b=>!(b.ok&&!b.ok())),w=b=>b.w||1;for(let k=0;k<3&&pool.length;k++){let s=pool.reduce((a,b)=>a+w(b),0),r=Math.random()*s,i=0;for(;i<pool.length;i++){r-=w(pool[i]);if(r<=0)break}ch.push(pool.splice(Math.min(i,pool.length-1),1)[0])}}
 if(!ch.length){G.paused=false;return}
 ov(`<h2>${src||(rare?'Boss ganimeti':G.night+'. gün')}</h2><p class="sub">${src?(rare?'Kamp temizlendi. Nadir bir güç seç.':'Kamp temizlendi. Kalıcı bir güç seç.'):rare?'Nadir bir güç seç.':'Gece atlatıldı. Bir lütuf seç.'}</p><div class="boons${rare?' rare':''}">${ch.map((b,i)=>`<button data-i="${i}"><b>${b.n}</b><span>${b.d}</span></button>`).join('')}</div>`);
 $('ovb').querySelectorAll('.boons button').forEach(el=>el.onclick=()=>{const b=ch[+el.dataset.i];b.f();G.took.push(b.k);sfx('ui');closeOv();G.paused=false})}
function ov(h){$('ovb').innerHTML=h;$('ov').classList.remove('hide')}
function closeOv(){$('ov').classList.add('hide')}

/* ---------- ekranlar ---------- */
function show(id){$('menu').classList.toggle('hide',id!=='menu');$('hud').classList.toggle('hide',id!=='game');scr=id}
function toMenu(){if(G){cleanup();G=null}closeOv();endPlace();show('menu');if(ready)genWorld();$('mrec').textContent=META.best?`En uzun direniş: ${META.best} gece`:''}
function startGame(){if(!ready)return;ensureAudio();show('game');newGame();resize();$('hname').textContent=HERO.n;portrait($('hpor'),'hero');if(!META.tut){META.tut=1;saveMeta();later(1.5,()=>msg(isTouch?'Saldır tuşuna art arda bas: üç vuruşluk kombo. İskelet kolunu kaldırınca Kaçış.':'Sol tık saldırı, sağ tık Kasırga, Boşluk zıplama, Shift takla, E inşa.',6))}}
function gameOver(){G.over=true;$('ban').classList.remove('on');banT=0;const sv=G.night-(G.phase==='night'?1:0);META.best=Math.max(META.best,sv);META.runs++;saveMeta();endPlace();closeBuild();
 ov(`<h2>Kale düştü</h2><p class="sub">${sv} gece dayandın.</p><div class="stats"><span><b>${G.kills}</b>iskelet</span><span><b>${G.bosses}</b>boss</span><span><b>${META.best}</b>en uzun</span></div><div class="row"><button id="oagain" class="big">Yeniden</button><button id="omenu">Ana menü</button></div>`);
 $('oagain').onclick=()=>{closeOv();cleanup();G=null;startGame()};$('omenu').onclick=toMenu;sfx('die')}
function pauseMenu(){if(!G||G.over||G.paused)return;G.paused=true;ov(`<h2>Durduruldu</h2><div class="col"><button id="pres" class="big">Devam et</button><button id="psnd">${muted?'Sesi aç':'Sesi kapat'}</button><button id="pauto">Otomatik saldırı: ${G.auto?'açık':'kapalı'}</button><button id="pquit">Oyunu bırak</button></div>`);
 $('pres').onclick=()=>{closeOv();G.paused=false};$('psnd').onclick=()=>{muted=!muted;if(MG)MG.gain.value=muted?0:.5;$('psnd').textContent=muted?'Sesi aç':'Sesi kapat'};$('pauto').onclick=()=>{G.auto=!G.auto;$('pauto').textContent='Otomatik saldırı: '+(G.auto?'açık':'kapalı')};
 $('pquit').onclick=()=>{if($('pquit').dataset.ok){const sv=G.night-1;META.best=Math.max(META.best,sv);saveMeta();toMenu()}else{$('pquit').dataset.ok=1;$('pquit').textContent='Emin misin? Bu oyun biter.'}}}
$('mplay').onclick=()=>{ensureAudio();sfx('ui');startGame()};$('mhow').onclick=()=>{$('howp').classList.toggle('hide')};
$('bpause').onclick=pauseMenu;$('bspd').onclick=()=>{G.speed=G.speed===1?2:1;$('bspd').textContent='x'+G.speed};
$('ban').onclick=()=>{$('ban').classList.remove('on');banT=0};

/* ---------- HUD ---------- */
let hudT=0;
function hud(dt){hudT-=dt;if(msgT>0&&(msgT-=dt)<=0)$('msg').classList.remove('on');if(banT>0&&(banT-=dt)<=0)$('ban').classList.remove('on');
 const h=G.hero,cdk=h.abcd>0?h.abcd/(8/G.bn.spin):0;$('bab').style.setProperty('--cd',(cdk*360)+'deg');$('bab').classList.toggle('rdy',cdk<=0&&!h.dead);$('bdg').classList.toggle('cd',h.dodgeCd>0);
 if(hudT>0)return;hudT=.1;
 $('chp').style.width=Math.max(0,G.castle.hp/G.castle.mx*100)+'%';$('chpt').textContent=`${Math.max(0,Math.ceil(G.castle.hp))} / ${G.castle.mx}`;
 $('gold').textContent=G.gold;
 $('hhp').style.width=(h.dead?0:h.hp/h.mx*100)+'%';$('hlv').textContent=h.dead?`Kalkıyor: ${Math.ceil(h.rt)} sn`:`${h.lvl}. seviye`;
 if(G.phase==='day'){$('pico').className='sun';$('ptxt').textContent=`${G.night}. gün · gece ${Math.ceil(G.t)} sn sonra`;document.body.classList.toggle('dusk',G.t<10)}else{$('pico').className='moon';const left=G.queue.length+G.en.filter(e=>!e.dead&&!e.camp).length;$('ptxt').textContent=`${G.night}. gece · ${left} iskelet`;document.body.classList.remove('dusk')}
 const sites=G.blds.filter(b=>!b.done);if(!wallA)$('bhintg').textContent=sites.length&&!h.building&&!h.dead&&!placing?(sites.length===1?'Yarım kalan bir iskele var. Yanında dur, şövalye bitirsin.':`${sites.length} iskele yarım. Yanlarında dur, şövalye bitirsin.`):'';
 drawMini()}

/* ---------- çizim eşitleme ---------- */
const CL={hs:new THREE.Color(0x9a9080),hn:new THREE.Color(0x4a5e98),gs:new THREE.Color(0x3a3028),gn:new THREE.Color(0x161c30),ss:new THREE.Color(0xffc890),sn:new THREE.Color(0x8fb0ff),fs:new THREE.Color(0x3a3440),fn:new THREE.Color(0x0e1630)};
function lights(dark){hemi.color.copy(CL.hs).lerp(CL.hn,dark);hemi.groundColor.copy(CL.gs).lerp(CL.gn,dark);hemi.intensity=2.2-1.1*dark;sun.color.copy(CL.ss).lerp(CL.sn,dark);sun.intensity=3.2-1.6*dark;scene.fog.color.copy(CL.fs).lerp(CL.fn,dark);scene.background.copy(scene.fog.color);
 sun.position.set(camT.x-7,18,camT.z+9);sun.target.position.copy(camT);
 const cand=[{x:CC.x,y:4.6,z:CC.z,c:0xff8a30,i:1.4},{x:CC.x+.7,y:2.1,z:CC.z+1.7,c:0xff9a40,i:.9},{x:CC.x+1.7,y:2.1,z:CC.z+.7,c:0xff9a40,i:.9}];
 if(G){for(const b of G.blds)if(b.done){if(b.t==='brazier')cand.push({x:b.x+.5,y:1.7,z:b.z+.5,c:0xff8a30,i:1.4});else if(b.t==='fire')cand.push({x:b.x+.5,y:2,z:b.z+.5,c:0xff6a20,i:.9});else if(b.t==='storm')cand.push({x:b.x+.5,y:2,z:b.z+.5,c:0xa080ff,i:.8});else if(b.t==='spirit')cand.push({x:b.x+.5,y:1.2,z:b.z+.5,c:0x40ffa0,i:.6});else if(b.t==='altar')cand.push({x:b.x+.5,y:1,z:b.z+.5,c:0xff3040,i:.6});else if(b.t==='mine')cand.push({x:b.x+.5,y:.8,z:b.z+.5,c:0xffc040,i:.4})}
  for(const p of G.portals)cand.push({x:p.position.x,y:1.2,z:p.position.z,c:0x9a40ff,i:G.phase==='night'?1.4:.5});const h=G.hero;if(h&&!h.dead)cand.push({x:h.x,y:2,z:h.z,c:0xffb070,i:.8+.4*dark})}
 for(const c of cand)c.d=d2(c.x,c.z,camT.x,camT.z);cand.sort((a,b)=>a.d-b.d);
 PL.forEach((l,i)=>{const c=cand[i];if(!c||c.d>VIEW*2.4){l.intensity=0;return}l.position.set(c.x,c.y,c.z);l.color.set(c.c);l.intensity=c.i*(1.6+4.4*dark)})}
function flashMats(mats,f,base=0){for(const m of mats){if(f>0){m.emissive.setRGB(1,1,1);m.emissiveIntensity=f*2.5}else{if(m.userData.base){m.emissiveIntensity=m.userData.base}else m.emissiveIntensity=0}}}
function sync(dt,t,simDt){const nt=t*.001;
 for(const e of G.en){const near=Math.abs(e.x-camT.x)+Math.abs(e.z-camT.z)<VIEW*2.6;e.hold.visible=near||e.boss;
  e.hold.position.set(e.x,0,e.z);if(e.dead&&e.dt>1.8)e.hold.position.y=-(e.dt-1.8)*.7;e.hold.rotation.y=e.face;
  if(near){e.acc=(e.acc||0)+simDt;e.an.m.update(e.acc);e.acc=0}else{e.acc=(e.acc||0)+simDt;if(e.acc>.2){e.an.m.update(e.acc);e.acc=0}}
  if(e.flash>0||e.fl0){flashMats(e.mats,Math.max(0,e.flash)/.12);e.fl0=e.flash>0}
  if(!e.dead&&e.hp<e.mx&&e.rise<=0)setBar(e.bar,e.x,(e.boss?e.def.s*5.6:1.4),e.z,e.hp/e.mx);else e.bar.visible=false}
 const h=G.hero;h.hold.position.set(h.x,h.jy||0,h.z);h.hold.rotation.y=h.face;h.an.m.update(simDt);h.ring.position.set(h.x,.04,h.z);if(h.flash>0||h.fl0){for(const m of h.mats){m.emissive.setRGB(1,.1,.1);m.emissiveIntensity=Math.max(0,h.flash)*8}h.fl0=h.flash>0}
 for(const p of G.props){if(p.shk>0){p.shk-=dt;p.vis.position.x=p.x+.5+Math.sin(nt*80)*.05;p.vis.scale.setScalar(PT[p.t].s*(1+p.shk*.6))}else{p.vis.position.x=p.x+.5;p.vis.scale.setScalar(PT[p.t].s)}}
 for(const b of G.blds){const v=b.vis;if(b.pop>0){b.pop-=dt;v.scale.setScalar(1+Math.sin((1-b.pop/.25)*Math.PI)*.15)}else v.scale.setScalar(1);
  if(b.shk>0){b.shk-=dt;v.position.x=b.x+.5+Math.sin(nt*70)*.04}else v.position.x=b.x+.5;
  const fl=v.userData&&v.userData.fl;if(fl)fl.scale.setScalar(fl.userData.base*(.9+.12*Math.sin(nt*9+b.x)+.06*Math.sin(nt*23+b.z)));
  if(b.t==='storm'&&v.userData.head)v.userData.head.rotation.y+=dt*1.5;if(b.t==='spirit'&&v.userData.head)v.userData.head.position.y=1+.2*(b.lv-1)+Math.sin(nt*2+b.x)*.06;
  if(!b.done){b.bar.userData.f.material=BARM.y;setBar(b.bar,b.x+.5,1.5,b.z+.5,b.prog||0)}else if(b.hp<b.mx){b.bar.userData.f.material=BARM.g;setBar(b.bar,b.x+.5,b.t==='wall'?1.35:2.2,b.z+.5,b.hp/b.mx)}else b.bar.visible=false}
 if(castleObj)castleObj.traverse(o=>{if(o.isSprite&&o.userData.glow)o.scale.setScalar(o.userData.base*(.9+.1*Math.sin(nt*8+o.position.x*5)))});
 for(const p of G.portals){p.children[1].material.opacity=.6+.3*Math.sin(nt*3);const s=G.phase==='night'?1+Math.sin(nt*4)*.05:.8;p.scale.setScalar(s);p.children[0].rotation.z+=dt*.6}
 if(wallA){const P=wallPlan();P.forEach((p,i)=>{const g=wallGhost(i);g.visible=true;g.position.set(p.x+.5,0,p.z+.5);for(const m of g.userData.ms)m.material=p.ok?GHM.ok:GHM.no});for(let i=P.length;i<WG.length;i++)WG[i].visible=false;const n=P.filter(p=>p.ok).length;$('bhintg').textContent=`${n} duvar · ${n*costOf('wall')} altın`}
 else if(ghost){const [x,z]=ghostTile(),ok=canPlace(x,z)&&G.gold>=costOf(placing);ghost.position.set(x+.5,0,z+.5);for(const m of ghost.userData.ms)m.material=ok?GHM.ok:GHM.no}
 if(!h.dead){camT.x+=(h.x-camT.x)*Math.min(1,dt*6);camT.z+=(h.z-camT.z)*Math.min(1,dt*6)}
 cam.position.copy(camT).add(CAMOFF);
 if(shakeA>0){shakeA=Math.max(0,shakeA-dt*1.4);const a=shakeA*shakeA*2.2;cam.position.x+=(Math.random()-.5)*a;cam.position.y+=(Math.random()-.5)*a;cam.position.z+=(Math.random()-.5)*a}
 cam.lookAt(camT.x+(cam.position.x-camT.x-CAMOFF.x),camT.y+(cam.position.y-camT.y-CAMOFF.y),camT.z+(cam.position.z-camT.z-CAMOFF.z))}

/* ---------- döngü ---------- */
let last=performance.now(),menuA=0;
function frame(t){requestAnimationFrame(frame);let dt=Math.min(.05,(t-last)/1000);last=t;
 if(scr==='game'&&G){readInput();let simDt=0;
  if(!G.paused&&!G.over){if(freeze>0){freeze-=dt}else{let s=dt*G.speed;simDt=s;while(s>0){const k=Math.min(s,.034);step(k);s-=k;if(G.paused||G.over||freeze>0)break}}}
  partUpd(dt);chipUpd(dt);fxUpd(dt);sync(dt,t,simDt);lights(G.dark);hud(dt);floatUpd(dt)}
 else{menuA+=dt*.05;camT.set(CC.x+Math.cos(menuA)*6,0,CC.z+Math.sin(menuA)*6);cam.position.copy(camT).add(CAMOFF);cam.lookAt(camT);lights(.85)}
 renderer.render(scene,cam)}
function chkRot(){$('rot').classList.toggle('on',isTouch&&innerHeight>innerWidth)}addEventListener('resize',chkRot);chkRot();
requestAnimationFrame(frame);
loadAssets(p=>{$('loadb').style.width=(p*100)+'%'}).then(()=>{ready=true;genWorld();$('load').classList.add('hide');$('mbtn').classList.remove('hide');toMenu()}).catch(err=>{$('loadt').textContent='Yüklenemedi: '+err.message;console.error(err)});
window.__place=(t,x,z)=>{if(!canPlace(x,z))return;const b=placeSite(t,x,z);finishBld(b);return b};window.__sk={get G(){return G},planNight,newGame,startGame,step,startPlace,confirmPlace,endPlace,openBuild,inp,pad,META,BT,dawn,startNight,spawnE,flow,D,block,get ready(){return ready},hitE,killE,openBoons};
