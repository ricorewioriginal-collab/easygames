import * as THREE from 'three';
import { Tree, TreePreset } from '@dgreenheck/ez-tree';
const R = new THREE.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true, antialias: true }); R.setSize(512, 512); R.outputColorSpace = THREE.SRGBColorSpace;
const SP = {
  eiche: ['Oak Medium', o => { o.branch.levels = 2; o.leaves.count = 9; o.leaves.size *= 2.3; }], esche: ['Ash Medium', o => { o.branch.levels = 2; o.leaves.count = 11; o.leaves.size *= 2.4; }],
  espe: ['Aspen Medium', o => { o.leaves.count = 9; o.leaves.size *= 2.3; }], kiefer: ['Pine Medium', o => { o.leaves.count = 9; o.leaves.size *= 2.2; }], fichte: ['Pine Large', o => { o.leaves.count = 8; o.leaves.size *= 2.4; }], busch: ['Bush 1', o => { o.leaves.count = 6; o.leaves.size *= 1.9; }]
};
window.go = async () => {
  const out = {};
  for (const [k, [preset, mod]] of Object.entries(SP)) {
    const t = new Tree(); t.loadPreset(preset); const o = t.options; for (const l of [0, 1, 2, 3]) { if (o.branch.segments[l]) o.branch.segments[l] = Math.max(3, Math.round(6 - l * 1.5)); if (o.branch.sections[l]) o.branch.sections[l] = Math.max(2, Math.round((o.branch.sections[l]) * .5)); }
    mod(o); t.generate(); await new Promise(r => setTimeout(r, 1200)); t.updateMatrixWorld(true);
    const geo = m => ({ p: [...m.geometry.attributes.position.array].map(v => +v.toFixed(3)), n: [...m.geometry.attributes.normal.array].map(v => +v.toFixed(3)), uv: [...m.geometry.attributes.uv.array].map(v => +v.toFixed(3)), f: [...m.geometry.index.array] });
    const b = geo(t.branchesMesh), l = geo(t.leavesMesh); const bb = new THREE.Box3().setFromObject(t);
    // Impostor
    const s = new THREE.Scene(); const H = bb.max.y, w = Math.max(-bb.min.x, bb.max.x, -bb.min.z, bb.max.z), S = Math.max(H, 2 * w) ;
    const ao = (map, leaf) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { m: { value: map }, H: { value: H }, w: { value: w }, leaf: { value: leaf } }, vertexShader: 'varying vec2 u;varying vec3 q;void main(){u=uv;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D m;uniform float H,w,leaf;varying vec2 u;varying vec3 q;void main(){vec4 c=texture2D(m,u);if(leaf>.5&&c.a<.4)discard;float d=length(vec3(q.x,(q.y-H*.6)*.8,q.z))/w;float a=leaf>.5?mix(.35,1.,clamp(d*.9,0.,1.))*mix(.6,1.1,clamp(q.y/H,0.,1.)):.45;gl_FragColor=vec4(pow(c.rgb*a,vec3(1./2.2)),1.);}' });
    const lm = t.leavesMesh.material, bm = t.branchesMesh.material;
    s.add(new THREE.Mesh(t.branchesMesh.geometry, ao(bm.map, 0)), new THREE.Mesh(t.leavesMesh.geometry, ao(lm.map, 1)));
    const c = new THREE.OrthographicCamera(-S / 2, S / 2, S, 0, -200, 400); c.position.set(0, 0, 100); R.setClearColor(0, 0); R.render(s, c); 
    out[k] = { b, l, H, w, S, img: R.domElement.toDataURL('image/png'), tris: [b.f.length / 3, l.f.length / 3], tint: [o.leaves.tint, o.bark.tint, o.leaves.type, o.bark.type] };
  }
  return out;
};
window.ready = 1;
