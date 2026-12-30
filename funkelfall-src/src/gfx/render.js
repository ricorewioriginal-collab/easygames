import * as THREE from 'three';
import { Post } from './post.js';
import { U } from './material.js';
/** Bildausgabe mit drei Qualitaetsstufen; "auto" passt sich der gemessenen Bildrate an */
export class Renderer {
  constructor(cv) {
    this.R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: false }); const R = this.R; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping; R.info.autoReset = false; this.post = new Post(R); this.q = 2; this.scale = 1; this.acc = 0; this.n = 0; this.slow = 0; this.good = 0; this.flash = 0;
  }
  set(q) { this.q = q; if (q < 2) this.post.dispose(); this.resize(true); }
  resize(force) { const w = Math.max(2, innerWidth), h = Math.max(2, innerHeight), dpr = Math.min(devicePixelRatio || 1, [1.1, 1.4, 1.75][this.q]) * this.scale; if (!force && w === this.w && h === this.h && dpr === this.dpr) return false; this.w = w; this.h = h; this.dpr = dpr; this.R.setPixelRatio(dpr); this.R.setSize(w, h, false); return true; }
  render(scene, cam, T) {
    const R = this.R; R.info.reset(); if (this.q > 1) { const w = Math.floor(this.w * this.dpr), h = Math.floor(this.h * this.dpr); this.post.size(w, h, 4); const u = this.post.fin.uniforms; u.k.value = T.bloom; u.sat.value = T.sat; U.uGlow.value = 1; this.post.render(scene, cam); } else { U.uGlow.value = .72; R.setRenderTarget(null); R.render(scene, cam); }
  }
  /** Aufloesung nachregeln; liefert -1, wenn selbst die kleinste Stufe nicht reicht */
  tune(dt) { this.acc += dt; this.n++; if (this.acc < 1.5) return 0; const f = this.n / this.acc; this.acc = this.n = 0; this.fps = f; if (f < 44) { this.good = 0; if (this.scale > .72) { this.scale = Math.max(.7, this.scale - .12); this.resize(true); } else if (++this.slow > 1) { this.slow = 0; return -1; } } else { this.slow = 0; if (f > 57 && this.scale < 1 && ++this.good > 5) { this.good = 0; this.scale = Math.min(1, this.scale + .1); this.resize(true); } } return 0; }
}
