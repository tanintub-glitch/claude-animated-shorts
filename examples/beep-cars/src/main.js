import { THREE, W, H, inkU } from './engine.js';
import { createStory, CUE, TOTAL, FPS } from './story.js';
const q = new URLSearchParams(location.search), s = +(q.get('scale') || 1);
const r = new THREE.WebGLRenderer({ antialias: true, stencil: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W * s, H * s); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; document.body.style.margin = 0; document.body.append(r.domElement);
inkU.px.value = 5.8 * s; inkU.res.value.set(W * s, H * s);
const st = createStory(r); window.meta = { CUE, TOTAL, FPS, shots: st.SHOTS };
window.grab = (f, ql = .94) => { st.frame(f / FPS); return r.domElement.toDataURL('image/jpeg', ql); };
if (q.has('play')) { const a = performance.now(); const loop = () => { st.frame(((performance.now() - a) / 1000) % TOTAL); requestAnimationFrame(loop); }; loop(); }
window.ready = true;
