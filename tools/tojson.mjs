import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const D='glb/',O='assets/';
fs.mkdirSync(O,{recursive:true});
for(const f of fs.readdirSync(D)){if(!f.endsWith('.glb'))continue;const doc=await io.read(D+f);const {json,resources}=await io.writeJSON(doc,{format:'gltf'});
 for(const b of json.buffers||[]){const r=resources[b.uri];b.uri='data:application/octet-stream;base64,'+Buffer.from(r).toString('base64')}
 for(const im of json.images||[]){if(im.uri&&resources[im.uri]){im.uri='data:'+(im.mimeType||'image/png')+';base64,'+Buffer.from(resources[im.uri]).toString('base64')}}
 fs.writeFileSync(O+f.replace('.glb','.json'),JSON.stringify(json))}
