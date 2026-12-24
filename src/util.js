import * as T from '../vendor/three.js';
T.ColorManagement.enabled = false; // colours are picked and drawn as seen on screen
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const sss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
// Smooth key track: Catmull-Rom style tangents, flat where a key is a local extreme, so it never overshoots.
export function track(keys) {
  const n = keys.length, m = keys.map((k, i) => { if (!i || i === n - 1) return 0; const a = (k[1] - keys[i - 1][1]) / (k[0] - keys[i - 1][0]), b = (keys[i + 1][1] - k[1]) / (keys[i + 1][0] - k[0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); });
  return t => { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (t > keys[i + 1][0]) i++;
    const h = keys[i + 1][0] - keys[i][0], k = (t - keys[i][0]) / h, k2 = k * k, k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * keys[i][1] + (k3 - 2 * k2 + k) * h * m[i] + (-2 * k3 + 3 * k2) * keys[i + 1][1] + (k3 - k2) * h * m[i + 1]; };
}
export const col = h => new T.Color(h);

// Triangle soup with colour and one extra vec3 attribute.
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.x = []; this.uv = []; }
  v(p, n, c, x, u, w) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.c.push(c.r, c.g, c.b); this.x.push(...(x || [0, 0, 0])); this.uv.push(u || 0, w || 0); }
  tri(a, b, c, k, x) { const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); this.v(a, n, k, x); this.v(b, n, k, x); this.v(c, n, k, x); }
  quad(a, b, c, d, k, x) { const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); for (const [p, u, w] of [[a, 0, 0], [b, 1, 0], [c, 1, 1], [a, 0, 0], [c, 1, 1], [d, 0, 1]]) this.v(p, n, k, x, u, w); }
  box(M, w, h, d, k, { top = 1, topD = top, sx = 0, x } = {}) { // base centred on the origin of M
    const P = (a, y, b) => V(a * w / 2 * (y ? top : 1) + (y ? sx : 0), y * h, b * d / 2 * (y ? topD : 1)).applyMatrix4(M);
    const f = [P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1)], b = [P(-1, 0, -1), P(1, 0, -1), P(1, 1, -1), P(-1, 1, -1)];
    this.quad(f[0], f[1], f[2], f[3], k, x); this.quad(b[1], b[0], b[3], b[2], k, x); this.quad(f[1], b[1], b[2], f[2], k, x); this.quad(b[0], f[0], f[3], b[3], k, x); this.quad(f[3], f[2], b[2], b[3], k, x); this.quad(b[0], b[1], f[1], f[0], k, x);
  }
  // Pillow of settled snow on a w by d patch, y is up out of the surface.
  slab(M, w, d, th, k, seed = 0, nu = 12, nv = 8) {
    const f = (u, v) => { const e = Math.pow(Math.max(0, (1 - u ** 6) * (1 - v ** 6)), .45); return th * e * (1 + .22 * Math.sin(u * 4.1 + seed) * Math.cos(v * 3.3 + seed * 1.7) + .1 * Math.sin(u * 11 + seed * 3 + v * 5)); };
    const at = (u, v) => V(u * w / 2, f(u, v), v * d / 2).applyMatrix4(M), N = new T.Matrix3().getNormalMatrix(M), e = .02;
    const nr = (u, v) => { const cu = clamp(u, -.97, .97), cv = clamp(v, -.97, .97); return V(-(f(cu + e, cv) - f(cu - e, cv)) / (e * w), 1, -(f(cu, cv + e) - f(cu, cv - e)) / (e * d)).applyMatrix3(N).normalize(); };
    const g = (i, n) => { const q = i / n * 2 - 1; return Math.sign(q) * (1 - (1 - Math.abs(q)) ** 1.6); };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = g(i, nu), u1 = g(i + 1, nu), v0 = g(j, nv), v1 = g(j + 1, nv);
      for (const [u, v] of [[u0, v0], [u0, v1], [u1, v1], [u0, v0], [u1, v1], [u1, v0]]) this.v(at(u, v), nr(u, v), k); }
  }
  // Tube through points with a radius per point.
  tube(pts, rad, k, seg = 10, M, flat = 1, x) {
    const cv = new T.CatmullRomCurve3(pts), n = (pts.length - 1) * 5, rings = []; let up = V(0, 1, 0);
    for (let i = 0; i <= n; i++) { const u = i / n, c = cv.getPoint(u), t = cv.getTangent(u); if (Math.abs(t.dot(up)) > .97) up = V(1, 0, 0); const r = t.clone().cross(up).normalize(), b = r.clone().cross(t);
      const q = u * (pts.length - 1), a = Math.min(pts.length - 2, q | 0), R = lerp(rad[a], rad[a + 1], ss(0, 1, q - a)); up = b;
      rings.push(Array.from({ length: seg + 1 }, (_, j) => { const h = j / seg * Math.PI * 2, d = r.clone().multiplyScalar(Math.cos(h)).addScaledVector(b, Math.sin(h) * flat); const p = c.clone().addScaledVector(d, R); if (M) { p.applyMatrix4(M); d.transformDirection(M); } return [p, d.normalize()]; })); }
    const e = [0, 0, 0];
    for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const a = rings[i][j], b = rings[i][j + 1], c = rings[i + 1][j + 1], d = rings[i + 1][j]; for (const q of [a, b, c, a, c, d]) this.v(q[0], q[1], k, x || e); }
    for (const [R, s] of [[rings[0], -1], [rings[n], 1]]) { const c = R.slice(0, seg).reduce((s, q) => s.add(q[0]), V()).multiplyScalar(1 / seg); for (let j = 0; j < seg; j++) s > 0 ? this.tri(c, R[j][0], R[j + 1][0], k, x || e) : this.tri(c, R[j + 1][0], R[j][0], k, x || e); }
  }
  // Solid of revolution about y in M: profile [[r, y], ...] bottom to top.
  lathe(M, prof, k, seg = 16, x) {
    const N = new T.Matrix3().getNormalMatrix(M);
    for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], nl = Math.hypot(y1 - y0, r0 - r1) || 1;
      for (let j = 0; j < seg; j++) { const q = (a, r, y) => [V(Math.sin(a) * r, y, Math.cos(a) * r).applyMatrix4(M), V(Math.sin(a) * (y1 - y0) / nl, (r0 - r1) / nl, Math.cos(a) * (y1 - y0) / nl).applyMatrix3(N).normalize()];
        const a = j / seg * 2 * Math.PI, b = (j + 1) / seg * 2 * Math.PI, A = q(a, r0, y0), B = q(b, r0, y0), C = q(b, r1, y1), D = q(a, r1, y1); for (const s of [A, B, C, A, C, D]) this.v(s[0], s[1], k, x); } }
  }
  build() { const g = new T.BufferGeometry(), f = (a, n) => new T.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('ex', f(this.x, 3)); g.setAttribute('uv', f(this.uv, 2)); return g; }
}
export const TRS = (x, y, z, ry = 0, rx = 0, rz = 0) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), V(1, 1, 1));

export const NOISE = /* glsl */`
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
`;
export const WAKE = /* glsl */`float wake(float t,float w,float s){ float a=t-w; if(a<0.) return 0.; return (1.-exp(-a*11.))*(1.+1.3*exp(-a*4.5))*(1.+.05*sin(a*17.+s*40.)+.03*sin(a*31.+s*9.)); }`;
export const wakeJS = (t, w, s = 0) => { const a = t - w; return a < 0 ? 0 : (1 - Math.exp(-a * 11)) * (1 + 1.3 * Math.exp(-a * 4.5)) * (1 + .05 * Math.sin(a * 17 + s * 40) + .03 * Math.sin(a * 31 + s * 9)); };
