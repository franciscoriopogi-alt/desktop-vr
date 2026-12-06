// Desktop AR offline cache. Bump V when you change index.html so phones pick up the new version.
const V='dar-v4';
const SHELL=['./','./index.html','./manifest.webmanifest'];
const MP='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const PRE=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
 MP+'/vision_bundle.mjs',MP+'/wasm/vision_wasm_internal.js',MP+'/wasm/vision_wasm_internal.wasm',MP+'/wasm/vision_wasm_nosimd_internal.js',MP+'/wasm/vision_wasm_nosimd_internal.wasm',
 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);
 await Promise.allSettled(SHELL.map(u=>c.add(u)));
 await Promise.allSettled(PRE.map(u=>c.add(new Request(u,{mode:'cors'}))));
 self.skipWaiting();
 const cs=await self.clients.matchAll({includeUncontrolled:true});cs.forEach(x=>x.postMessage({ready:true}))})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;const u=new URL(r.url);
 if(/youtube\.com|ytimg\.com|googlevideo\.com/.test(u.hostname))return;
 // pages: try the network first so updates arrive, fall back to the saved copy when offline
 if(r.mode==='navigate'){e.respondWith((async()=>{try{const n=await fetch(r);const c=await caches.open(V);c.put(r,n.clone()).catch(()=>{});return n}catch(_){return(await caches.match(r,{ignoreSearch:true}))||(await caches.match('./index.html'))||(await caches.match('./'))||Response.error()}})());return}
 // libraries, models and everything else: saved copy first, fetched once and kept
 e.respondWith((async()=>{const hit=await caches.match(r);if(hit)return hit;try{const n=await fetch(r);if(n&&(n.ok||n.type==='opaque')){const c=await caches.open(V);c.put(r,n.clone()).catch(()=>{})}return n}catch(_){return Response.error()}})())});
