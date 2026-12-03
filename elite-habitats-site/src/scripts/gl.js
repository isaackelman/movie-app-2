// One fixed WebGL canvas. Each plane follows a DOM frame, so layout, alt text
// and links stay in the document while the picture is drawn by a shader.
import * as THREE from 'three';
import gsap from 'gsap';

const COVER = /* glsl */ `
vec2 cover(vec2 uv, vec2 plane, vec2 img) {
  float rp = plane.x / plane.y;
  float ri = img.x / img.y;
  vec2 s = rp > ri ? vec2(1.0, ri / rp) : vec2(rp / ri, 1.0);
  return (uv - 0.5) * s + 0.5;
}`;

const VERT = /* glsl */ `
uniform float uBend;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec3 p = position;
  p.y += sin(uv.x * 3.14159265) * uBend;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

// Gallery image: sliding-door reveal and parallax inside the frame. On hover
// the picture pushes in slightly and drifts toward the pointer, with a faint
// magnification right under it. No ripple, no colour split.
const ITEM = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uImg;
uniform vec2 uPlane;
uniform vec2 uMouse;
uniform float uReveal;
uniform float uHover;
uniform float uTime;
uniform float uShift;
uniform float uAxis;
varying vec2 vUv;
${COVER}
void main() {
  if (vUv.x > uReveal) discard;
  vec2 uv = vUv;
  float zoom = 1.16 + (1.0 - uReveal) * 0.22 + uHover * 0.04;
  uv = (uv - 0.5) / zoom + 0.5;
  uv += mix(vec2(0.0, -uShift), vec2(uShift, 0.0), uAxis) * 0.05;

  vec2 toMouse = uMouse - vec2(0.5);
  uv += toMouse * 0.025 * uHover;

  vec2 d = vUv - uMouse;
  d.x *= uPlane.x / uPlane.y;
  float fall = smoothstep(0.45, 0.0, length(d)) * uHover;
  uv -= (vUv - uMouse) * fall * 0.035;

  gl_FragColor = vec4(texture2D(uTex, cover(uv, uPlane, uImg)).rgb, 1.0);
}`;

// Hero: first seen through the five slats and doorway of the mark, which then
// open to the full frame. Later images arrive as six doors sliding in turn.
const HERO = /* glsl */ `
precision highp float;
uniform sampler2D uA;
uniform sampler2D uB;
uniform vec2 uImgA;
uniform vec2 uImgB;
uniform vec2 uPlane;
uniform float uMix;
uniform float uRise;
uniform float uOpen;
uniform float uShift;
varying vec2 vUv;
${COVER}
float bar(vec2 s, float c, float h, float dir, float hw, float rise) {
  float slope = clamp((s.x - c) / 0.102, -0.5, 0.5) * 0.114 * dir;
  float top = (h + slope) * rise + uOpen * 2.0;
  return step(abs(s.x - c), hw) * step(s.y, top) * step(0.0, s.y);
}
void main() {
  float aspect = uPlane.x / uPlane.y;
  // The mark is half the frame tall, or narrower on tall screens so it fits.
  float h0 = min(0.5, 0.62 * aspect / 1.113);
  float w0 = h0 * 1.113 / aspect;
  vec2 size = vec2(mix(w0, 1.0, uOpen), mix(h0, 1.0, uOpen));
  vec2 origin = vec2(mix(0.5 - w0 * 0.5, 0.0, uOpen), mix(0.48 - h0 * 0.5, 0.0, uOpen));
  vec2 s = (vUv - origin) / size;
  float hw = mix(0.051, 0.62, uOpen);
  float m = 0.0;
  m = max(m, bar(s, 0.051, 0.545, 1.0, hw, smoothstep(0.0, 0.6, uRise)));
  m = max(m, bar(s, 0.230, 0.745, 1.0, hw, smoothstep(0.1, 0.7, uRise)));
  m = max(m, bar(s, 0.409, 0.945, 1.0, hw, smoothstep(0.2, 0.8, uRise)));
  m = max(m, bar(s, 0.588, 0.945, -1.0, hw, smoothstep(0.3, 0.9, uRise)));
  m = max(m, bar(s, 0.9485, 0.545, -1.0, hw, smoothstep(0.4, 1.0, uRise)));
  if (m < 0.5) discard;

  vec2 uv = vUv;
  float zoom = 1.08 + (1.0 - uOpen) * 0.16;
  uv = (uv - 0.5) / zoom + 0.5;
  uv.y += uShift * 0.035;

  float p = smoothstep(0.0, 1.0, uMix);
  float door = p;
  vec2 uvA = uv;
  vec2 uvB = uv;
  vec3 a = texture2D(uA, cover(uvA, uPlane, uImgA)).rgb;
  vec3 b = texture2D(uB, cover(uvB, uPlane, uImgB)).rgb;
  gl_FragColor = vec4(mix(a, b, door), 1.0);
}`;

function textureFrom(img) {
  return new Promise((resolve) => {
    const done = () => {
      if (!img.naturalWidth) return resolve(null);
      const tex = new THREE.Texture(img);
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      resolve(tex);
    };
    if (img.complete) done();
    else {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', () => resolve(null), { once: true });
    }
  });
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class Stage {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    this.renderer.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
    this.geometry = new THREE.PlaneGeometry(1, 1, 16, 16);
    this.blank = new THREE.Texture();
    this.items = [];
    this.time = 0;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.w = document.documentElement.clientWidth;
    this.h = window.innerHeight;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.w, this.h, false);
    this.camera.left = -this.w / 2;
    this.camera.right = this.w / 2;
    this.camera.top = this.h / 2;
    this.camera.bottom = -this.h / 2;
    this.camera.updateProjectionMatrix();
  }

  addImage(img) {
    const el = img.parentElement;
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: ITEM,
      uniforms: {
        uTex: { value: this.blank },
        uImg: { value: new THREE.Vector2(1, 1) },
        uPlane: { value: new THREE.Vector2(1, 1) },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uReveal: { value: 0 },
        uHover: { value: 0 },
        uTime: { value: 0 },
        uShift: { value: 0 },
        uAxis: { value: img.dataset.axis === 'x' ? 1 : 0 },
        uBend: { value: 0 },
      },
    });
    const mesh = new THREE.Mesh(this.geometry, material);
    mesh.visible = false;
    this.scene.add(mesh);
    const item = { kind: 'image', el, img, mesh, u: material.uniforms, ready: false, target: { x: 0.5, y: 0.5 } };
    this.items.push(item);

    textureFrom(img).then((tex) => {
      if (!tex) {
        // Fall back to the plain image if the texture cannot be read.
        img.removeAttribute('data-gl');
        this.scene.remove(mesh);
        this.items = this.items.filter((i) => i !== item);
        return;
      }
      item.u.uTex.value = tex;
      item.u.uImg.value.set(img.naturalWidth, img.naturalHeight);
      item.ready = true;
    });

    const zone = el.closest('a, figure') || el;
    zone.addEventListener('pointerenter', (e) => {
      const r = el.getBoundingClientRect();
      item.target.x = item.u.uMouse.value.x = (e.clientX - r.left) / r.width;
      item.target.y = item.u.uMouse.value.y = 1 - (e.clientY - r.top) / r.height;
      gsap.to(item.u.uHover, { value: 1, duration: 1.4, ease: 'power3.out', overwrite: true });
    });
    zone.addEventListener('pointerleave', () =>
      gsap.to(item.u.uHover, { value: 0, duration: 1.4, ease: 'power3.out', overwrite: true })
    );
    zone.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      item.target.x = (e.clientX - r.left) / r.width;
      item.target.y = 1 - (e.clientY - r.top) / r.height;
    });
    return item;
  }

  addHero(el, imgs) {
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: HERO,
      uniforms: {
        uA: { value: this.blank },
        uB: { value: this.blank },
        uImgA: { value: new THREE.Vector2(1, 1) },
        uImgB: { value: new THREE.Vector2(1, 1) },
        uPlane: { value: new THREE.Vector2(1, 1) },
        uMix: { value: 0 },
        uRise: { value: 0 },
        uOpen: { value: 0 },
        uShift: { value: 0 },
        uBend: { value: 0 },
      },
    });
    const mesh = new THREE.Mesh(this.geometry, material);
    mesh.visible = false;
    this.scene.add(mesh);
    const u = material.uniforms;
    const item = { kind: 'hero', el, mesh, u, ready: false };
    this.items.push(item);

    const slides = imgs.map(() => null);
    let index = 0;
    let busy = false;
    const ready = textureFrom(imgs[0]).then((tex) => {
      if (!tex) return false;
      slides[0] = { tex, w: imgs[0].naturalWidth, h: imgs[0].naturalHeight };
      u.uA.value = tex;
      u.uImgA.value.set(slides[0].w, slides[0].h);
      item.ready = true;
      return true;
    });
    imgs.slice(1).forEach((img, i) => {
      textureFrom(img).then((tex) => {
        if (tex) slides[i + 1] = { tex, w: img.naturalWidth, h: img.naturalHeight };
      });
    });

    const next = () => {
      const to = (index + 1) % slides.length;
      if (busy || !slides[to] || !mesh.visible) return;
      busy = true;
      u.uB.value = slides[to].tex;
      u.uImgB.value.set(slides[to].w, slides[to].h);
      gsap.to(u.uMix, {
        value: 1,
        duration: 1.8,
        ease: 'sine.inOut',
        onComplete: () => {
          u.uA.value = slides[to].tex;
          u.uImgA.value.copy(u.uImgB.value);
          u.uMix.value = 0;
          index = to;
          busy = false;
        },
      });
    };

    // Remove the hero from the WebGL stage (the page then shows plain photos,
    // which cannot go blank if a phone drops the WebGL context).
    const stop = () => {
      mesh.visible = false;
      this.scene.remove(mesh);
      this.items = this.items.filter((i) => i !== item);
    };
    return { u, ready, start: () => setInterval(next, 6500), stop };
  }

  update(dt, velocity) {
    this.time += dt;
    const bend = clamp(velocity * 0.0001, -0.008, 0.008);
    const { w, h } = this;
    for (const item of this.items) {
      if (!item.ready) continue;
      const r = item.el.getBoundingClientRect();
      const visible = r.width > 0 && r.bottom > -80 && r.top < h + 80 && r.right > -80 && r.left < w + 80;
      item.mesh.visible = visible;
      if (!visible) continue;
      item.mesh.position.set(r.left + r.width / 2 - w / 2, h / 2 - (r.top + r.height / 2), 0);
      item.mesh.scale.set(r.width, r.height, 1);
      item.u.uPlane.value.set(r.width, r.height);
      if (item.kind === 'hero') {
        item.u.uShift.value = clamp(-r.top / h, 0, 1);
        continue;
      }
      item.u.uTime.value = this.time;
      item.u.uBend.value = bend;
      item.u.uShift.value =
        item.u.uAxis.value > 0.5
          ? clamp((r.left + r.width / 2 - w / 2) / w, -1, 1)
          : clamp((r.top + r.height / 2 - h / 2) / h, -1, 1);
      const m = item.u.uMouse.value;
      m.x += (item.target.x - m.x) * 0.08;
      m.y += (item.target.y - m.y) * 0.08;
    }
    this.renderer.render(this.scene, this.camera);
  }
}
