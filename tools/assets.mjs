import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,resample,quantize,weld} from '@gltf-transform/functions';
import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const K='kk/',A=K+'KayKit-Character-Pack-Adventures-1.0/addons/kaykit_character_pack_adventures/',S=K+'KayKit-Character-Pack-Skeletons-1.0/addons/kaykit_character_pack_skeletons/',DG=K+'KayKit-Dungeon-Remastered-1.0/addons/kaykit_dungeon_remastered/Assets/gltf/';
const OUT='glb/';fs.mkdirSync(OUT,{recursive:true});
async function proc(src,dst,{keepAnims=null,dropNodes=[],q=true}={}){const d=await io.read(src),r=d.getRoot();
 for(const a of r.listAnimations())if(!keepAnims||!keepAnims.includes(a.getName())){for(const c of a.listChannels())c.dispose();for(const sm of a.listSamplers()){sm.dispose()}a.dispose()}
 for(const n of r.listNodes())if(dropNodes.includes(n.getName()))n.dispose();
 for(const x of r.listAccessors())if(x.listParents().every(p=>p.propertyType==='Root'))x.dispose();
 await d.transform(prune(),dedup(),resample({tolerance:1e-3}),...(q?[quantize({quantizeNormal:10,quantizeTexcoord:12,quantizePosition:14})]:[]));
 await io.write(OUT+dst,d);console.log(dst,(fs.statSync(OUT+dst).size/1024).toFixed(0)+'KB',r.listAnimations().length+' anim')}
await proc(A+'Characters/gltf/Knight.glb','knight.glb',{keepAnims:['Idle','Running_A','1H_Melee_Attack_Chop','1H_Melee_Attack_Slice_Diagonal','1H_Melee_Attack_Slice_Horizontal','2H_Melee_Attack_Spin','Dodge_Forward','Hit_A','Death_A','Interact','Cheer','Block_Hit','Jump_Full_Short'],dropNodes:['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Spike_Shield','2H_Sword'],q:false});
await proc(S+'Characters/gltf/Skeleton_Minion.glb','sk_minion.glb',{keepAnims:['Idle_Combat','Walking_D_Skeletons','Running_C','1H_Melee_Attack_Chop','1H_Melee_Attack_Slice_Diagonal','2H_Melee_Attack_Chop','1H_Ranged_Shoot','Spellcast_Shoot','Spellcast_Summon','Hit_A','Hit_B','Death_C_Skeletons','Spawn_Ground_Skeletons','Taunt','Cheer'],q:false});
for(const k of['Warrior','Rogue','Mage'])await proc(S+`Characters/gltf/Skeleton_${k}.glb`,`sk_${k.toLowerCase()}.glb`,{keepAnims:[],q:false});
for(const w of['Skeleton_Blade','Skeleton_Axe','Skeleton_Crossbow','Skeleton_Staff','Skeleton_Shield_Small_A','Skeleton_Shield_Large_A'])await proc(S+`Assets/gltf/${w}.gltf`,`w_${w.replace('Skeleton_','').toLowerCase()}.glb`);
await proc(A+'Assets/gltf/crossbow_2handed.gltf','w_xbow2.glb');
for(const p of['wall_half','pillar_decorated','column','torch_lit','torch_mounted','banner_red','banner_patternA_red','chest_gold','coin_stack_large','candle_triple','barrier','rubble_large','rubble_half','barrel_large','crates_stacked','sword_shield_broken','table_small_decorated_A','floor_foundation_allsides','wall_corner','box_stacked']){const f=fs.existsSync(DG+p+'.gltf.glb')?DG+p+'.gltf.glb':DG+p+'.glb';await proc(f,'d_'+p+'.glb')}
