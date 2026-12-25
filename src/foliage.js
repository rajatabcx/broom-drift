// The living green of the Painted Meadow: blades of grass, and trees made of thousands of small dabs of paint. One wind moves all of it.
import * as T from '../vendor/three.js';
import { V, rng, Geo, col } from './util.js';
import { U, material, COMMON } from './worlds.js';

// gusts are patches of noise that travel over the land. Grass bows and leaves turn when the same gust reaches them.
export const WIND = `const vec2 WD=vec2(.88,-.47); float gust(vec2 p){ float a=N(p*.021-WD*uT*.34),b=N(p*.085-WD*uT*.85+9.); return smoothstep(.30,.85,a*.68+b*.32); }`;
// the colour of the meadow itself, shared by the ground and every blade, so the grass melts into the hill behind it
export const MEADOW = `vec3 meadow(vec2 p){ float a=N(p/115.+3.),b=N(p/34.),c=N(p/9.+20.); float g=smoothstep(.38,.66,a*.55+b*.33+c*.12),k=smoothstep(.52,.74,N(p/61.+40.)*.7+b*.3); return mix(mix(vec3(.37,.47,.16),vec3(.62,.58,.24),g),vec3(.23,.35,.15),k*.75); }`;

// ---------------- grass
// height, slope and thickness of the land under the grass are worked out once into a small map, not again for every blade
const RES = 200, SIZE = 170, fields = {}, uFd = { value: null }, uFo = { value: new T.Vector3() }, uGc = { value: new T.Vector2() }, uPw = { value: .002 }, uLow = { value: 1 };
const bakeM = new T.ShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: { uN: U.uN, uO: { value: new T.Vector3() }, uI: { value: 0 } }, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: COMMON + `uniform vec3 uO; uniform float uI; layout(location=0) out vec4 o; void main(){ vec2 p=uO.xy+gl_FragCoord.xy*uO.z; int w=int(uI+.5); float h=hW(w,p),e=1.5; vec2 g=vec2(hW(w,p+vec2(e,0))-hW(w,p-vec2(e,0)),hW(w,p+vec2(0,e))-hW(w,p-vec2(0,e)))/(2.*e); float n=1./sqrt(1.+dot(g,g)); o=vec4(h,g,smoothstep(1.3,2.8,h)*smoothstep(.80,.90,n)); }` });
const tri = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), bakeM), qs = new T.Scene(), qc = new T.Camera(); tri.frustumCulled = false; qs.add(tri);
const fw = V();
export function bakeField(renderer, cam, w) {
  fw.set(0, 0, -1).applyQuaternion(cam.quaternion).setY(0).normalize(); uGc.value.set(cam.position.x, cam.position.z); uFw.value.set(fw.x, fw.z); const s = SIZE / RES, x = cam.position.x + fw.x * FAR * .36, z = cam.position.z + fw.z * FAR * .36;
  const F = fields[w] ||= { rt: new T.WebGLRenderTarget(RES, RES, { type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false }), o: new T.Vector3(1e9, 0, s) }, ox = (Math.floor(x / s / 8) * 8 - RES / 2) * s, oz = (Math.floor(z / s / 8) * 8 - RES / 2) * s;
  if (F.o.x !== ox || F.o.y !== oz) { F.o.set(ox, oz, s); bakeM.uniforms.uO.value.copy(F.o); bakeM.uniforms.uI.value = w; renderer.setRenderTarget(F.rt); renderer.render(qs, qc); }
  uFd.value = F.rt.texture; uFo.value.copy(F.o); }
const FAR = 140, uFw = { value: new T.Vector2(0, -1) };
const GVS = `in vec4 iG; uniform sampler2D uFd; uniform vec3 uFo; uniform vec2 uGc,uFw; uniform float uSpan,uWide,uTall,uIn,uPw,uLow; out vec3 vR; out float vT; flat out float vS,vG; flat out vec3 vN,vB;
  ${WIND} ${MEADOW}
  vec4 land(vec2 p){ vec2 q=(p-uFo.xy)/uFo.z-.5,f=fract(q); ivec2 i=ivec2(floor(q)); return mix(mix(texelFetch(uFd,i,0),texelFetch(uFd,i+ivec2(1,0),0),f.x),mix(texelFetch(uFd,i+ivec2(0,1),0),texelFetch(uFd,i+ivec2(1,1),0),f.x),f.y); }
  void main(){ float r=fract(iG.z+position.z*.371),r2=fract(iG.w+position.z*.617); vec2 mid=uGc+uFw*uSpan*.36, o=(iG.xy-.5)*uSpan, c=o+uSpan*floor((mid-o)/uSpan+.5); c+=(vec2(r,r2)-.5)*step(.5,position.z)*uWide*16.;
    float e=distance(c,mid)/(uSpan*.5), dc=distance(c,uGc); vec4 L=land(c); float thick=.50+.75*N(c/17.+5.);
    float h=uTall*(.42+.78*r2)*thick*L.w*(1.-smoothstep(.74,1.,e))*smoothstep(uIn*.7,uIn+.01,dc)*uLow*smoothstep(.5,1.7,distance(vec3(c.x,L.x+.5,c.y),uCam));
    if(h<.04){ gl_Position=vec4(2.,2.,2.,1.); return; }
    float t=position.y,a=r*6.283,g=gust(c); vec3 b=vec3(c.x,L.x-.07,c.y); vec2 cd=normalize(uCam.xz-c); vec2 cr=vec2(cd.y,-cd.x),ow=vec2(cos(a),sin(a)); vec2 side=normalize(mix(ow,cr*(dot(cr,ow)<0.?-1.:1.),.7));
    vec2 lean=vec2(cos(a*3.+1.),sin(a*3.+1.))*(.14+.40*r2)+WD*(.08+.95*g*g)+vec2(sin(uT*2.4+r*14.+c.x),cos(uT*2.+r2*14.+c.y))*(.03+.09*g);
    vec2 q=c-uGust.xy; float gd=length(q); float gw=uGust.w*smoothstep(uGust.z,0.,gd); lean+=q/(gd+.1)*gw*1.7;
    q=c-uP.xz; gd=length(q); lean+=q/(gd+.05)*smoothstep(1.7,.2,gd)*smoothstep(5.,1.5,uP.y-L.x)*1.5;
    vec2 bend=lean*t*t*h; b.xz+=bend; b.y+=h*t-dot(bend,bend)*.42/h; b.xz+=side*position.x*max(uWide*(.7+.6*r),uPw*distance(uCam,b)*.75)*(1.-t*.78);
    vT=t; vS=r; vG=g; vN=normalize(vec3(-L.y,1.,-L.z)); vB=meadow(c); vR=vec3(c.x,L.x+h*.4*t+.05,c.y); vec4 W=vec4(b,1.); vR.y=b.y; gl_Position=projectionMatrix*viewMatrix*W; }`;
const GFS = `in vec3 vR; in float vT; flat in float vS,vG; flat in vec3 vN,vB;
  void main(){ int w=seen(vR); float sh=shadow(vR,vN),k=vT+(vS-.5)*.26,d=distance(vR,uCam); vec3 B=mix(vB*.60,vB*.98,smoothstep(.10,.42,k)); B=mix(B,vB*1.16+vec3(.055,.04,.012),smoothstep(.56,.74,k)); B=mix(B,vec3(.80,.74,.42),step(.87,vS)*smoothstep(.35,.62,k)*.75); B*=vS<.14?.80:1.; B+=vec3(.09,.08,.03)*vG*vG*smoothstep(.3,.9,k);
    B=mix(B,vB,smoothstep(45.,100.,d)*.7); put(draw(w,B,vN,vR,sh,0),vec3(0,1,0),.09); }`;
let grasses = [], old = null;
function layer(add, n, span, wide, tall, inner, seg, prongs) { const P = [], I = [], q = rng(n), o = new Float32Array(n * 4).map(() => q()), b = new T.InstancedBufferGeometry(); for (let k = 0; k < prongs; k++) { const s = P.length / 3; for (let i = 0; i < seg; i++) P.push(-1, i / seg, k, 1, i / seg, k); P.push(0, 1, k); for (let i = 0; i < seg; i++) { const a = s + i * 2; if (i < seg - 1) I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else I.push(a, a + 1, a + 2); } }
  b.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); b.setAttribute('iG', new T.InstancedBufferAttribute(o, 4)); b.setIndex(I); b.instanceCount = n;
  return add(b, material(GVS, GFS, { side: T.DoubleSide, cast: false, uniforms: { uFd, uFo, uGc, uFw, uPw, uLow, uSpan: { value: span }, uWide: { value: wide }, uTall: { value: tall }, uIn: { value: inner } } })); }
export function makeMeadow(add, q, oldGrass) { old = oldGrass; grasses = [layer(add, q.blades, 38, .0135, 1.02, 0, 4, 1), layer(add, q.tufts, FAR, .040, 1.12, 11, 2, 4)]; }
// which grass this world wears; up high nobody can see a blade, so none are drawn
export function dressMeadow(w, cam, px, up) { uPw.value = 2 * Math.tan(cam.fov * Math.PI / 360) / px; uLow.value = Math.max(0, Math.min(1, (95 - up) / 45)); const on = w === 0 && uLow.value > 0; grasses.forEach((g, i) => { g.visible = on && (i || up < 40); }); if (old) old.visible = w !== 0; }

// ---------------- trees
const BLOBS = [[0, 6.5, 0, 2.7], [2.3, 5.5, .7, 2.0], [-2.1, 5.8, -.6, 2.1], [.5, 5.2, -2.2, 1.9], [-.4, 5.3, 2.2, 1.95], [1.5, 6.9, -1.2, 1.7], [-1.3, 7.2, 1.0, 1.6]], MID = V(0, 5.0, 0);
const LEAVES = (() => { const q = rng(41), out = []; for (const b of BLOBS) { const n = Math.round(470 * (b[3] / 2) ** 2); for (let i = 0; i < n; i++) { const t = q() * 2 - 1, a = q() * 6.283, s = Math.sqrt(1 - t * t), N_ = V(s * Math.cos(a), t, s * Math.sin(a)), R = b[3] * (.92 + q() * .2), p = V(b[0] + N_.x * R, b[1] + N_.y * R * .84, b[2] + N_.z * R); if (BLOBS.some(o => o !== b && Math.hypot(p.x - o[0], (p.y - o[1]) / .84, p.z - o[2]) < o[3] * .84)) continue; out.push({ p, n: N_.lerp(p.clone().sub(MID).normalize(), .45).normalize(), r: q(), s: .215 * (.6 + q() * .95), o: q() }); } } return out.sort((a, b) => a.o - b.o); })();
const HEX = [[0, -1], [.72, -.45], [.62, .42], [0, 1], [-.66, .40], [-.70, -.42]];
// keep: how many of the dabs. The ones left grow to fill the gaps, so a tree far away has the same shape as one close by
export function leafy(keep, grow, detail, trunk) { const P = [], N_ = [], X = [], C = [], I = []; const v = (p, n, x, c) => { P.push(p.x, p.y, p.z); N_.push(n.x, n.y, n.z); X.push(...x); C.push(...c); return P.length / 3 - 1; };
  const ico = new T.IcosahedronGeometry(1, detail).attributes.position; for (const b of BLOBS) for (let i = 0; i < ico.count; i++) { const n = V(ico.getX(i), ico.getY(i), ico.getZ(i)); I.push(v(V(b[0] + n.x * b[3] * .95, b[1] + n.y * b[3] * .80, b[2] + n.z * b[3] * .95), n.clone().lerp(V(b[0] + n.x * b[3], b[1] + n.y * b[3], b[2] + n.z * b[3]).sub(MID).normalize(), .45).normalize(), [4, .5, 0], [0, 0])); }
  for (let i = 0; i < trunk.p.length; i += 3) I.push(v(V(trunk.p[i], trunk.p[i + 1], trunk.p[i + 2]), V(trunk.n[i], trunk.n[i + 1], trunk.n[i + 2]), [0, 0, 0], [0, 0]));
  for (const l of LEAVES.slice(0, Math.round(LEAVES.length * keep))) { const k = HEX.map((h, i) => { const z = .72 + .56 * ((l.r * 97 + i * 1.7 + Math.sin(l.r * 300 + i * 2.4)) % 1); return v(l.p, l.n, [1, l.r, l.s * grow], [h[0] * z, h[1] * z]); }); I.push(k[0], k[1], k[2], k[0], k[2], k[3], k[0], k[3], k[4], k[0], k[4], k[5]); }
  const g = new T.InstancedBufferGeometry(); for (const [k, a, n] of [['position', P, 3], ['normal', N_, 3], ['ex', X, 3], ['cr', C, 2]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), n)); g.setIndex(I); return g; }
export const TVS = `in vec3 ex; in vec2 cr; in vec4 iA,iB; out vec3 vW,vN,vL; flat out vec3 vC; flat out float vK,vS,vT,vR; ${WIND}
  void main(){ int k=int(ex.x+.5); float s=iB.y; bool ok=int(iB.z+.5)==int(uW.x+.5);
  #ifdef DEPTH
    if(k==1) ok=false;
  #endif
    if(!ok){ gl_Position=vec4(2.,2.,2.,1.); return; }
    float c=cos(iB.x),q=sin(iB.x); mat2 m=mat2(c,-q,q,c); vec3 p=position,n=normal; p.xz=m*p.xz; n.xz=m*n.xz; n=normalize(n/vec3(1.,iB.w,1.)); p*=vec3(iA.w,iA.w*iB.w,iA.w); vec3 W=iA.xyz+p; float g=gust(iA.xz+p.xz*2.),up=max(position.y-1.5,0.);
    W.xz+=(WD*(g*g*.13+sin(uT*1.5+s*20.)*.018*(.4+g))+vec2(sin(uT*1.1+p.y),cos(uT*1.3+p.x))*.012)*up*iA.w;
    vec2 e=W.xz-uGust.xy; float gd=length(e),gw=uGust.w*smoothstep(uGust.z*1.6,0.,gd); W.xz+=e/(gd+.1)*gw*up*.16;
    vC=W; float r=ex.y; g=min(g+gw,1.5);
    // the tone of a dab: the sun, its own luck, and patches of light that the wind drags through the crown
    vT=dot(n,uSun)*.92+(r-.5)*.50+(N(vec2(W.x*.55+W.y*.31,W.z*.55-W.y*.42)+s*50.)-.5)*.62+(N(vec2(W.x+W.z*.35,W.y*.8+W.z*.6)*.36-vec2(1.25,.42)*uT+s*9.)-.5)*(.50+1.05*g)-smoothstep(5.4,3.4,position.y)*.30;
    if(k==1){ vec3 V_=normalize(uCam-W); if(dot(n,V_)<-.45){ gl_Position=vec4(2.,2.,2.,1.); return; }
      W+=vec3(sin(uT*(1.5+r*1.6)+r*40.),sin(uT*(1.3+r*1.2)+r*70.),cos(uT*(1.6+r)+r*55.))*(.035+.10*g)*iA.w; float a=r*6.283+sin(uT*(1.4+r*2.)+r*30.)*(.14+.60*g); vec2 u=mat2(cos(a),-sin(a),sin(a),cos(a))*(cr*vec2(1.,1.-.28*g*(.5+.5*sin(uT*3.1+r*60.))))*ex.z*iA.w*mix(.50,1.,smoothstep(4.,24.,distance(W,uCam)));
      W+=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*u.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*u.y+n*(r-.4)*.25*iA.w; }
    vW=W; vN=n; vL=position; vK=float(k); vS=s; vR=r; gl_Position=projectionMatrix*viewMatrix*vec4(W,1.); }`;
export const TFS = `in vec3 vW,vN,vL; flat in vec3 vC; flat in float vK,vS,vT,vR;
  float hs(float p){ return h11(vS*p); }
  void main(){ int w=seen(vW),k=int(vK+.5); float d=distance(vW,uCam); vec3 V=(vW-uCam)/d; if(d<9.&&k!=0&&h11(dot(floor(gl_FragCoord.xy),vec2(1.,57.)))>(d-3.)/6.) discard;
    if(k==0){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float bk=N(vec2(vL.x*7.+vL.z*7.,vL.y*.9)); vec3 c=draw(w,vec3(.44,.27,.21),n,vW,shadow(vW,n),2); c=mix(c,vec3(.15,.09,.10),(1.-aa(.30,bk))*.45*smoothstep(420.,60.,d)); put(c*mix(vec3(.62,.60,.72),vec3(1.),smoothstep(-.4,3.2,vL.y)),n,.55); return; }
    float sh=d<1000.?shadow((k==1?vC:vW)+uSun*3.2,vN):1.; sh*=1.-aa(.60,N(vC.xz/310.+uT*.012)*.7+N(vC.xz/90.+uT*.02)*.3)*.8;
    float t=k==1?vT:vT_core(); t=mix(min(t*.8+.02,.36)-.13,t,sh);
    vec3 A=mix(vec3(.47,.58,.17),vec3(.64,.65,.23),hs(77.)); A=mix(A,vec3(.86,.55,.18),step(.93,hs(31.))*.9); vec3 dk=A*vec3(.22,.29,.42)+vec3(.012,.022,.03),lo=A*vec3(.41,.50,.52)+vec3(.0,.012,.02),md=A*vec3(.70,.76,.68);
    vec3 c=mix(dk,lo,smoothstep(-.17,-.12,t)); c=mix(c,md,smoothstep(.13,.18,t)); c=mix(c,A,smoothstep(.40,.45,t)); c=mix(c,A*1.17+vec3(.07,.06,.01),smoothstep(.80,.85,t)); c*=.95+.10*vR;
    put(haze0(c,V,d,0.),vec3(0,1,0),.4); }`.replace('vT_core()', '(dot(normalize(vN),uSun)*.92-.22+(N(vL.xy*1.7+vS*9.)*.5+N(vL.zy*1.9+uT*.25)*.5-.5)*.9)');
