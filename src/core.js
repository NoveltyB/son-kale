/* ===== Son Kale: çekirdek, veriler ===== */
const GW=64,GH=64,CC={x:32.5,z:32.5},CH=1.5;
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(a+Math.random()*(b-a+1)),clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[Math.floor(Math.random()*a.length)];
const d2=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
const angD=(a,b)=>{let d=a-b;return Math.atan2(Math.sin(d),Math.cos(d))};

/* ---------- yapılar ---------- */
const BT={
 wall:{n:'Duvar',d:'Yolu keser. Düşman ya dolaşır ya kırmaya uğraşır.',c:12,hp:260,bt:1.1},
 archer:{n:'Arbalet kulesi',d:'Hızlı ok atar.',c:60,hp:170,rng:7,dmg:12,rate:.65,bt:3.2},
 fire:{n:'Ateş kulesi',d:'Alev topu atar, alan hasarı verir.',c:120,hp:240,rng:7.5,dmg:34,rate:1.9,splash:1.8,bt:4.5},
 storm:{n:'Şimşek kulesi',d:'Yıldırımı 3 düşmana sıçrar.',c:150,hp:160,rng:6.5,dmg:22,rate:1.3,chain:3,bt:4.5},
 spirit:{n:'Ruh kulesi',d:'Çevresindekileri yavaşlatır ve aşındırır.',c:90,hp:160,rng:4.5,dmg:6,rate:1,slow:.45,bt:3.5},
 mine:{n:'Hazine sandığı',d:'Her şafakta 25 altın getirir.',c:100,hp:150,gold:25,bt:3.5},
 brazier:{n:'Meşale',d:'Karanlığı aydınlatır. Yakınındaki kuleler ve şövalye %20 fazla vurur.',c:30,hp:90,lr:5,bt:1.2},
 altar:{n:'Kan sunağı',d:'Yakındaki yapıları onarır, şövalyeyi iyileştirir.',c:130,hp:190,rng:5,heal:7,bt:4.5},
};
const BORDER=['wall','archer','brazier','mine','fire','storm','spirit','altar'];

/* ---------- düşmanlar: hepsi iskelet ailesi ---------- */
/* m: model, w: sağ el, wl: sol el, s: ölçek, walk/atk: animasyon */
const ET={
 minion:{n:'İskelet',m:'sk_minion',w:'w_blade',s:.42,hp:42,spd:1.3,dmg:7,rate:1.5,r:.3,cost:1,from:1,walk:'Walking_D_Skeletons',wts:1.1,atk:'1H_Melee_Attack_Chop',hit:.45},
 rogue:{n:'İskelet haydut',m:'sk_rogue',w:'w_blade',s:.4,hp:30,spd:2.3,dmg:5,rate:1.1,r:.28,cost:1.2,from:2,walk:'Running_C',wts:1.2,atk:'1H_Melee_Attack_Slice_Diagonal',hit:.4},
 archer:{n:'İskelet okçu',m:'sk_rogue',w:'w_crossbow',s:.4,hp:40,spd:1.15,dmg:8,rate:2,rng:4.6,r:.28,cost:2,from:3,walk:'Walking_D_Skeletons',wts:1,atk:'1H_Ranged_Shoot',hit:.5,tint:0x9ab0ff},
 warrior:{n:'İskelet savaşçı',m:'sk_warrior',w:'w_axe',wl:'w_shield_large_a',s:.46,hp:140,spd:.95,dmg:14,rate:1.8,armor:5,r:.36,cost:3,from:4,walk:'Walking_D_Skeletons',wts:.9,atk:'1H_Melee_Attack_Chop',hit:.45},
 mage:{n:'İskelet büyücü',m:'sk_mage',w:'w_staff',s:.44,hp:70,spd:1,dmg:9,rate:2.2,rng:4.2,heal:14,r:.3,cost:3,from:6,walk:'Walking_D_Skeletons',wts:.9,atk:'Spellcast_Shoot',hit:.5},
 cursed:{n:'Lanetli iskelet',m:'sk_minion',s:.44,hp:60,spd:1.5,dmg:0,boom:90,r:.32,cost:2.5,from:7,walk:'Running_C',wts:1,atk:'Taunt',hit:.3,glow:0x90ff40},
 brute:{n:'Kemik dev',m:'sk_warrior',w:'w_axe',s:.62,hp:220,spd:.85,dmg:22,rate:2.2,armor:3,r:.45,cost:4,from:8,walk:'Walking_D_Skeletons',wts:.8,atk:'2H_Melee_Attack_Chop',hit:.5,tint:0xc8b8a0},
};
const BOSS=[
 {k:'b_king',n:'Kemik Kral',m:'sk_warrior',w:'w_axe',wl:'w_shield_large_a',s:1.05,hp:2300,spd:.8,dmg:45,rate:2.4,armor:4,r:.8,walk:'Walking_D_Skeletons',wts:.7,atk:'2H_Melee_Attack_Chop',hit:.5,glow:0xffc040,slam:2.2},
 {k:'b_lich',n:'Ölü Büyücü',m:'sk_mage',w:'w_staff',s:1,hp:1900,spd:.85,dmg:30,rate:2.2,rng:5,r:.7,walk:'Walking_D_Skeletons',wts:.7,atk:'Spellcast_Shoot',hit:.5,glow:0x60e0ff,summon:'minion'},
 {k:'b_giant',n:'Mezar Devi',m:'sk_minion',w:'w_blade',s:1.2,hp:3000,spd:.7,dmg:60,rate:2.6,r:.85,armor:2,walk:'Walking_D_Skeletons',wts:.6,atk:'2H_Melee_Attack_Chop',hit:.5,glow:0xa0ff40,slam:2.6},
 {k:'b_shade',n:'Gölge Haydut',m:'sk_rogue',w:'w_blade',s:.95,hp:1700,spd:1.5,dmg:28,rate:1.3,r:.7,walk:'Running_C',wts:.9,atk:'1H_Melee_Attack_Slice_Diagonal',hit:.4,glow:0xb060ff,summon:'rogue'},
];

/* ---------- şövalye ---------- */
const HERO={n:'Şövalye',hp:300,dmg:20,spd:3.7,s:.46};
const COMBO=[
 {a:'1H_Melee_Attack_Chop',ts:1.75,hit:.4,m:1,arc:2,rng:1.55,kb:3.5,tilt:-.5},
 {a:'1H_Melee_Attack_Slice_Diagonal',ts:1.75,hit:.38,m:1.15,arc:2.2,rng:1.6,kb:3.5,tilt:.6},
 {a:'1H_Melee_Attack_Slice_Horizontal',ts:1.45,hit:.42,m:1.8,arc:2.8,rng:1.85,kb:7,tilt:0},
];

/* ---------- lütuflar ---------- */
const BOONS=[
 {k:'u_fire',n:'Ateş kulesi',d:'Ateş kulesini kurabilirsin.',ok:()=>!G.unl.fire,f:()=>{G.unl.fire=1},w:3},
 {k:'u_storm',n:'Şimşek kulesi',d:'Şimşek kulesini kurabilirsin.',ok:()=>!G.unl.storm,f:()=>{G.unl.storm=1},w:3},
 {k:'u_spirit',n:'Ruh kulesi',d:'Ruh kulesini kurabilirsin.',ok:()=>!G.unl.spirit,f:()=>{G.unl.spirit=1},w:3},
 {k:'u_altar',n:'Kan sunağı',d:'Kan sunağını kurabilirsin.',ok:()=>!G.unl.altar&&G.night>=3,f:()=>{G.unl.altar=1},w:2},
 {k:'blade',n:'Ağır kılıç',d:'Kılıç darbeleri %25 fazla vurur.',f:()=>{G.bn.hdmg*=1.25}},
 {k:'crit',n:'Kör nokta',d:'Darbelerin %15\'i iki kat vurur.',ok:()=>G.bn.crit<.45,f:()=>{G.bn.crit+=.15}},
 {k:'vamp',n:'Kan emici',d:'Verdiğin hasarın %8\'i kadar iyileşirsin.',ok:()=>G.bn.vamp<.2,f:()=>{G.bn.vamp+=.08}},
 {k:'armor',n:'Kara zırh',d:'Şövalye %20 az hasar alır.',ok:()=>G.bn.harm>.5,f:()=>{G.bn.harm*=.8}},
 {k:'speed',n:'Hafif adım',d:'Şövalye %15 hızlı koşar ve saldırır.',ok:()=>G.bn.hspd<1.6,f:()=>{G.bn.hspd*=1.15}},
 {k:'spin',n:'Kasırga ustası',d:'Kasırga daha geniş döner, %30 daha çabuk dolar.',ok:()=>G.bn.spin<1.8,f:()=>{G.bn.spin*=1.3}},
 {k:'kb',n:'Ezici güç',d:'Darbeler düşmanı iki kat uzağa savurur.',ok:()=>G.bn.kb<3,f:()=>{G.bn.kb*=2}},
 {k:'hp',n:'Demir yürek',d:'Şövalyenin canı 80 artar ve dolar.',f:()=>{G.bn.hhp+=80;G.hero.mx+=80;G.hero.hp=G.hero.mx}},
 {k:'arrows',n:'Kara uçlu oklar',d:'Arbalet kuleleri %30 fazla vurur.',f:()=>{G.bn.archer*=1.3}},
 {k:'stone',n:'Granit',d:'Duvarların canı %60 artar.',f:()=>{G.bn.wall*=1.6;for(const b of G.blds)if(b.t==='wall'){b.mx*=1.6;b.hp*=1.6}}},
 {k:'gold',n:'Kan parası',d:'Hemen 120 altın.',f:()=>{G.gold+=120}},
 {k:'tax',n:'Haraç',d:'Her şafakta 20 altın fazla gelir.',f:()=>{G.bn.tax+=20}},
 {k:'miner',n:'Derin hazine',d:'Hazine sandıkları %50 fazla getirir.',ok:()=>G.blds.some(b=>b.t==='mine'),f:()=>{G.bn.mine*=1.5}},
 {k:'keep',n:'Kale onarımı',d:'Kalenin en fazla canı 300 artar ve tamamen dolar.',f:()=>{G.castle.mx+=300;G.castle.hp=G.castle.mx}},
 {k:'range',n:'Gözcü kuleleri',d:'Kulelerin menzili %12 artar.',f:()=>{G.bn.trng*=1.12}},
 {k:'tdmg',n:'Kan büyüsü',d:'Bütün kuleler %15 fazla vurur.',f:()=>{G.bn.tdmg*=1.15}},
 {k:'cheap',n:'Usta duvarcı',d:'Yapılar %20 ucuza çıkar.',ok:()=>G.bn.cost>.7,f:()=>{G.bn.cost*=.8}},
 {k:'fast',n:'Çekiç ustası',d:'Şövalye iki kat hızlı inşa eder.',ok:()=>G.bn.build<2,f:()=>{G.bn.build*=2}},
 {k:'loot',n:'Leş yağmacısı',d:'Düşmanlar %30 fazla altın düşürür.',f:()=>{G.bn.loot*=1.3}},
 {k:'thorns',n:'Dikenli duvar',d:'Duvara vuran düşman her vuruşta 12 hasar alır.',ok:()=>!G.bn.thorns,f:()=>{G.bn.thorns=12}},
 {k:'castle',n:'Kale okçuları',d:'Kale iki kat hızlı ok atar.',ok:()=>G.bn.crate>.6,f:()=>{G.bn.crate*=.5}},
];
const RARE=[
 {k:'r_blade',n:'Lanetli kılıç',d:'Kılıç darbeleri %50 fazla vurur.',f:()=>{G.bn.hdmg*=1.5}},
 {k:'r_heart',n:'Ölümsüz yürek',d:'Şövalyenin canı 200 artar, düştüğünde iki kat çabuk kalkar.',f:()=>{G.bn.hhp+=200;G.hero.mx+=200;G.hero.hp=G.hero.mx;G.bn.resp*=.5}},
 {k:'r_towers',n:'Kemik harcı',d:'Bütün kuleler %35 fazla vurur.',f:()=>{G.bn.tdmg*=1.35}},
 {k:'r_keep',n:'Kale ruhu',d:'Kalenin canı 600 artar ve dolar.',f:()=>{G.castle.mx+=600;G.castle.hp=G.castle.mx}},
 {k:'r_gold',n:'Kralın hazinesi',d:'Hemen 350 altın.',f:()=>{G.gold+=350}},
 {k:'r_spin',n:'Fırtına kılıcı',d:'Kasırga iki kat vurur ve %40 daha çabuk dolar.',f:()=>{G.bn.spind*=2;G.bn.spin*=1.4}},
];

/* ---------- basit geometri (ağaç, kaya, efekt) ---------- */
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3();
function P(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,glow=0){const n=g.index?g.toNonIndexed():g.clone();g.dispose();_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz));n.applyMatrix4(_m);n.userData={c:new THREE.Color(c),glow};return n}
const Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),Cy=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s),Co=(r,h,s=8)=>new THREE.ConeGeometry(r,h,s),Do=r=>new THREE.DodecahedronGeometry(r);
function merge(parts){const A=parts.filter(p=>!p.userData.glow),B=parts.filter(p=>p.userData.glow),all=A.concat(B);let n=0,na=0;for(const p of all)n+=p.attributes.position.count;for(const p of A)na+=p.attributes.position.count;
 const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
 for(const p of all){const c=p.userData.c,k=p.attributes.position.count;pos.set(p.attributes.position.array,o*3);nor.set(p.attributes.normal.array,o*3);for(let i=0;i<k;i++){col[(o+i)*3]=c.r;col[(o+i)*3+1]=c.g;col[(o+i)*3+2]=c.b}o+=k;p.dispose()}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
 g.addGroup(0,na,0);if(n>na)g.addGroup(na,n-na,1);g.computeBoundingSphere();return g}
const MAT=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
const GLOW=new THREE.MeshBasicMaterial({vertexColors:true});
const MATS=[MAT,GLOW];
const mk=g=>new THREE.Mesh(g,MATS);
function deadTreeGeo(){const p=[],c=0x2e2622;p.push(P(Cy(.07,.16,1.7,6),c,0,.85,0),P(Cy(.035,.07,.85,5),c,.24,1.35,0,0,0,-.9),P(Cy(.03,.06,.75,5),c,-.2,1.55,.08,.3,0,.8),P(Cy(.02,.045,.55,4),c,0,1.78,-.16,-.8,0,0),P(Cy(.015,.03,.4,4),c,.42,1.62,0,0,0,-1.4));return merge(p)}
function pineGeo(){const p=[],c=0x1c2a22;p.push(P(Cy(.07,.09,.5,6),0x2e2218,0,.25,0),P(Co(.6,.95,7),c,0,.85,0),P(Co(.46,.85,7),0x203026,0,1.3,0),P(Co(.3,.75,7),0x24342a,0,1.72,0));return merge(p)}
function rockGeo(){return merge([P(Do(.42),0x3e3e44,0,.2,0,0,0,0,1,.6,1),P(Do(.22),0x48484e,.25,.12,.2,.5,0,0,1,.7,1)])}
function graveGeo(){return merge([P(Bx(.3,.45,.08),0x55555c,0,.22,0),P(Cy(.15,.15,.08,8),0x55555c,0,.45,0,Math.PI/2),P(Bx(.36,.04,.5),0x2e2a24,0,.02,.18)])}
