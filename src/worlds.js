import * as T from '../vendor/three.js';
import { rng, lerp, ss } from './util.js';
// One lattice of random numbers, read the same way by the GPU (drawing) and by JS (flying, collisions).
const r = rng(77), LAT = new Float32Array(65536).map(() => r());
export const noiseTex = new T.DataTexture(LAT, 256, 256, T.RedFormat, T.FloatType); noiseTex.needsUpdate = true;
export function N(x, y) { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * f * (f * (f * 6 - 15) + 10); g = g * g * g * (g * (g * 6 - 15) + 10);
  const a = i & 255, b = (a + 1) & 255, c = (j & 255) << 8, d = ((j + 1) & 255) << 8; return lerp(lerp(LAT[a + c], LAT[b + c], f), lerp(LAT[a + d], LAT[b + d], f), g); }
export function hW(w, x, z) {
  const a = N(x / 820, z / 820), b = N(x / 290 + 17, z / 290 + 17), c = N(x / 83 + 5, z / 83 + 5), d = N(x / 27, z / 27);
  if (w === 0) { const v = ss(.012, .075, Math.abs(N(x / 1150 + 40, z / 1150 + 40) - .5)); return lerp(-8, 5 + 80 * a * a + 46 * b * a + 9 * c + 1.4 * d, v); }
  if (w === 1) { const q = 1 - Math.abs(2 * b - 1); return -14 + 62 * a + 130 * q * q * a + 12 * c + 1.4 * d; }
  const s = a * 5.2 + c * .35, f = Math.floor(s); return -21 + (f + ss(.72, .98, s - f)) * 15 + 3 * c + 1.2 * d;
}
export const NAMES = ['The Painted Meadow', 'Shadow Valley', 'The Red Ink'];
export const SUNS = [new T.Vector3(-.55, .52, -.65), new T.Vector3(.12, .20, -1), new T.Vector3(.42, .46, -.78)].map(v => v.normalize());
export const U = { // shared by every material
  uN: { value: noiseTex }, uT: { value: 0 }, uCam: { value: new T.Vector3() }, uP: { value: new T.Vector3() }, uW: { value: new T.Vector2(0, 0) },
  uGt: { value: new T.Vector4(0, 0, 0, 0) }, uGn: { value: new T.Vector3(0, 0, 1) }, uPass: { value: 0 }, uShOn: { value: 1 }, uSun: { value: SUNS[0].clone() }, uSh: { value: null }, uShM: { value: new T.Matrix4() }, uSh2: { value: null }, uShM2: { value: new T.Matrix4() }, uGust: { value: new T.Vector4(0, 0, 14, 0) }, uFade: { value: 0 },
};
export const world = { a: 0, b: 0 };
// world.a is the world she is flying in. view.w is the world the camera is still in: for a blink, while she is through the gate and the camera is not, they differ.
export const view = { w: 0 };
export const height = (x, z) => hW(world.a, x, z);

export const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D uN,uSh,uSh2; uniform vec4 uGust; uniform float uT,uPass,uShOn,uFade; uniform vec3 uCam,uP,uSun,uGn; uniform vec2 uW; uniform vec4 uGt; uniform mat4 uShM,uShM2;
float N(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*f*(f*(f*6.-15.)+10.); ivec2 a=ivec2(i)&255,b=(a+1)&255;
  return mix(mix(texelFetch(uN,a,0).r,texelFetch(uN,ivec2(b.x,a.y),0).r,f.x),mix(texelFetch(uN,ivec2(a.x,b.y),0).r,texelFetch(uN,b,0).r,f.x),f.y); }
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float hW(int w,vec2 p){ float a=N(p/820.),b=N(p/290.+17.),c=N(p/83.+5.),d=N(p/27.);
  if(w==0){ float v=smoothstep(.012,.075,abs(N(p/1150.+40.)-.5)); return mix(-8.,5.+80.*a*a+46.*b*a+9.*c+1.4*d,v); }
  if(w==1){ float q=1.-abs(2.*b-1.); return -14.+62.*a+130.*q*q*a+12.*c+1.4*d; }
  float s=a*5.2+c*.35,f=floor(s); return -21.+(f+smoothstep(.72,.98,s-f))*15.+3.*c+1.2*d; }
float height(vec2 p){ return hW(int(uW.x+.5),p); }
`;
export const FRAG = /* glsl */`
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN;
float aa(float e,float x){ float w=clamp(fwidth(x)*.75,1e-4,.25); return smoothstep(e-w,e+w,x); }
float br(vec3 p){ return N(p.xz*.31+p.y*.23)*.6+N(p.zx*1.3+p.y*1.1)*.4; }
// The gate is a real opening. This world stops where the hole begins (pass 0), and the next world is drawn on its own, only beyond the hole (pass 1).
int seen(vec3 p){ if(uGt.w>0.){ float c=dot(uCam-uGt.xyz,uGn),s=dot(p-uGt.xyz,uGn); if(uPass>.5){ if(s*c>0.) discard; } else if(s*c<0.){ vec3 q=uCam+(p-uCam)*(c/(c-s))-uGt.xyz; if(dot(q,q)<uGt.w*uGt.w) discard; } } return int(uW.x+.5); }
float tap(sampler2D m,vec3 p,float bias){ vec2 sz=vec2(textureSize(m,0)),st=p.xy*sz-.5,f=fract(st); ivec2 b=ivec2(floor(st)); float z=p.z-bias; vec4 q=vec4(step(z,texelFetch(m,b,0).r),step(z,texelFetch(m,b+ivec2(1,0),0).r),step(z,texelFetch(m,b+ivec2(0,1),0).r),step(z,texelFetch(m,b+ivec2(1,1),0).r)); return smoothstep(.22,.78,mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y)); }
bool inside(vec3 p){ return all(greaterThan(p,vec3(.006)))&&all(lessThan(p,vec3(.994))); }
float shadow(vec3 W,vec3 Nn){ if(uShOn<.5) return 1.; vec3 p=(uShM*vec4(W+Nn*.12,1.)).xyz*.5+.5; if(inside(p)) return tap(uSh,p,.0007); p=(uShM2*vec4(W+Nn*.9,1.)).xyz*.5+.5; return inside(p)?tap(uSh2,p,.0016):1.; }
// ---- skies ----
float Np(vec2 p,int per){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); int x=int(i.x)%per; if(x<0) x+=per; int X=(x+1)%per,y=int(i.y)&255,Y=(y+1)&255; return mix(mix(texelFetch(uN,ivec2(x,y),0).r,texelFetch(uN,ivec2(X,y),0).r,f.x),mix(texelFetch(uN,ivec2(x,Y),0).r,texelFetch(uN,ivec2(X,Y),0).r,f.x),f.y); }
float cloudsM(vec2 q){ return Np(q,16)*.5+Np(q*2.+vec2(0,7.),32)*.27+Np(q*5.+vec2(0,3.),80)*.15+Np(q*10.,160)*.08; } // wraps cleanly all the way round
vec3 sky0(vec3 d,vec3 s){ float y=max(d.y,0.); float b=N(d.xz*5./(y+.35)+9.)*.05; vec3 c=mix(vec3(.93,.88,.70),vec3(.45,.70,.78),smoothstep(0.,.20,y+b)); c=mix(c,vec3(.13,.41,.62),smoothstep(.12,.62,y+b));
  float sd=dot(d,s); c=mix(c,vec3(1.,.93,.72),smoothstep(.80,1.,sd)*.55); c=mix(c,vec3(1.25,1.18,.95),smoothstep(.9975,.9980,sd));
  float az=atan(d.x,-d.z)/6.2831853+.5; vec2 q=vec2(az*16.+uT*.004,y*7.5); float m=cloudsM(q+vec2(0,3.))-.40-abs(y-.17)*1.25; float m2=cloudsM(q+vec2(s.x*.10-.03,3.16))-.40-abs(y-.17)*1.25;
  float e=smoothstep(.045,.055,m); vec3 cl=mix(vec3(.70,.73,.80),vec3(.99,.96,.88),smoothstep(-.019,-.011,m-m2)); cl=mix(cl,vec3(.86,.84,.83),(1.-smoothstep(.085,.095,m))*.6); return mix(c,cl,e*smoothstep(.0,.03,y)); }
vec3 sky1(vec3 d,vec3 s,float sun){ float y=max(d.y,0.); vec3 c=mix(vec3(1.,.80,.42),vec3(.95,.47,.16),smoothstep(0.,.24,y)); c=mix(c,vec3(.42,.13,.14),smoothstep(.2,.62,y)); c=mix(c,vec3(.10,.04,.09),smoothstep(.55,1.,y));
  float sd=dot(d,s); c=mix(c,vec3(1.,.90,.60),smoothstep(.72,1.,sd)*.6); if(sun>.5) c=mix(c,vec3(1.18,1.05,.74),aa(.9835,sd));
  float az=atan(d.x,-d.z)/6.2831853+.5; float m=Np(vec2(az*19.+uT*.006,y*26.),19)*.6+Np(vec2(az*57.+uT*.01,y*60.),57)*.4; c=mix(c,c*vec3(.72,.50,.44),smoothstep(.592,.608,m)*smoothstep(.02,.08,y)*smoothstep(.55,.2,y)*.75); return c; }
vec3 sky2(vec3 d,vec3 s){ float y=max(d.y,0.); float az=atan(d.x,-d.z)/6.2831853+.5; float st=Np(vec2(az*20.+uT*.01,y*38.),20)*.55+Np(vec2(az*69.,y*120.+4.),69)*.3+Np(vec2(az*250.,y*260.),250)*.15;
  vec3 c=mix(vec3(.90,.13,.09),vec3(.55,.05,.05),smoothstep(.0,.16,y+(st-.5)*.12)); c=mix(c,vec3(.045,.045,.055),smoothstep(.488,.512,st+smoothstep(.06,.30,y)*.62-.22)); c=mix(c,vec3(.27,.27,.31),smoothstep(.59,.61,Np(vec2(az*13.,y*22.),13)*.7+st*.3)*smoothstep(.16,.32,y));
  float sd=dot(d,normalize(s*vec3(1,.75,1))); float mo=aa(.977,sd+(st-.5)*.0012); vec3 mc=mix(vec3(.93,.91,.86),vec3(.70,.69,.68),aa(.55,N(d.xy*26.)*.6+N(d.xy*60.)*.4)); c=mix(c,mc,mo*(1.-smoothstep(.65,.67,st)*.8)); return c; }
const vec3 S0=vec3(-.5514,.5213,-.6517),S1=vec3(.1168,.1947,-.9738),S2=vec3(.4207,.4607,-.7813);
vec3 sky(int w,vec3 d){ return w==0?sky0(d,S0):w==1?sky1(d,S1,1.):sky2(d,S2); }
// ---- the three hands that draw. kind: 0 ground 1 leaves 2 rock 3 figure 4 water 5 cloud 6 glow
vec3 hand0(vec3 B,vec3 Nn,vec3 W,float sh,int k,float d){ vec3 L=S0; float b=br(W*(k==3?9.:1.)); float l=dot(Nn,L)*.5+.5; if(k!=3&&k!=5) sh*=mix(1.,.0,aa(.60,N(W.xz/310.+uT*.012)*.7+N(W.xz/90.+uT*.02)*.3)*.85);
  l=l*mix(.52,1.,sh)+(b-.5)*(k==1?.34:k==3?.06:.20); vec3 lo=B*vec3(.40,.42,.60)+vec3(.015,.012,.035),hi=B*1.20+vec3(.09,.075,.01);
  if(k==2){ float bn=smoothstep(.2,-.6,Nn.y)*.5+smoothstep(30.,0.,W.y)*.25; lo=B*vec3(.50,.46,.60)+vec3(.02,.02,.045)+vec3(.05,.06,.01)*bn; lo=mix(lo,lo*.80,aa(.55,N(vec2(W.y*.45+N(W.xz*.12)*2.,3.))*.7+b*.3)*smoothstep(260.,40.,d)); lo=mix(lo,lo*1.22,aa(.66,N(vec2(W.x+W.z,W.y*.5)*.35+7.)*.7+b*.3)*smoothstep(260.,40.,d)); }
  if(k==3){ lo=B*vec3(.60,.57,.70)+vec3(.02,.015,.04); hi=B*1.12+vec3(.08,.065,.02); }
  if(k==5){ lo=vec3(.66,.70,.80); B=vec3(.93,.91,.88); hi=vec3(1.0,.98,.92); }
  return mix(lo,mix(B,hi,aa(k==3?.80:.76,l)),aa(k==3?.46:.47,l)); }
vec3 haze0(vec3 c,vec3 V,float d,float y){ float f=1.-exp(-max(d-90.,0.)*.00046); f=mix(f,floor(f*8.+N(V.xz*30.))/8.,.35); vec3 h=mix(vec3(.66,.78,.80),vec3(.98,.90,.70),smoothstep(.2,1.,dot(V,normalize(vec3(S0.x,0,S0.z))))); return mix(c,h,clamp(f,0.,.94)); }
vec3 hand1(vec3 B,vec3 Nn,vec3 W,float d,vec3 V,int k){ float f=1.-exp(-max(d-25.,0.)*.00105); float n=N(W.xz*.012+W.y*.01); float q=floor(f*7.+n*.6)/7.; f=mix(f,q,.55); f=max(f,smoothstep(34.,-6.,W.y)*smoothstep(60.,700.,d)*.55*(.6+.6*n));
  vec3 h=sky1(normalize(vec3(V.x,.035+max(V.y,0.)*.5,V.z)),S1,0.); h=mix(h*vec3(.80,.62,.56),h,f); vec3 dark=k==5?vec3(.30,.10,.09):vec3(.022,.012,.022); if(k==0) dark=mix(vec3(.085,.038,.040),vec3(.215,.100,.062),aa(.56,N(vec2(dot(W.xz,vec2(.86,.5))*.30,dot(W.xz,vec2(-.5,.86))*.035))*.75+N(W.xz*.02)*.3)*smoothstep(500.,40.,d));
  float rim=pow(1.-abs(dot(Nn,V)),3.)*smoothstep(-.1,.9,dot(V,S1)); vec3 c=mix(dark,h,clamp(f,0.,.96)); if(k==3) c=mix(c,vec3(1.,.62,.24),smoothstep(.30,.75,pow(1.-abs(dot(Nn,V)),1.6)*(.45+.75*smoothstep(-.4,.8,Nn.y)))); return c; }
vec3 hand2(vec3 B,vec3 Nn,vec3 W,float sh,int k,float d,vec3 V){ vec3 K=vec3(.030,.030,.038),G=vec3(.20,.20,.235),I=vec3(.87,.85,.80),R=vec3(.80,.085,.065); float s=N(vec2(dot(W.xz,vec2(.8,.6))*.09,dot(W.xz,vec2(-.6,.8))*.9+W.y*1.3)); float b=mix(br(W),s,.5);
  float l=dot(Nn,S2)*mix(.35,1.,sh)+(b-.5)*.30; vec3 c;
  if(k==0) c=mix(mix(K,G,aa(.30,Nn.y*.6+b*.3)),I,aa(.40,l)*step(.72,Nn.y)); else if(k==1) c=mix(mix(K,R*.55,aa(.18,l)),mix(R,I,aa(.72,l)),aa(.40,l)); else if(k==3){ float lum=dot(B,vec3(.3,.6,.1)); vec3 base=B.r>B.g*2.1&&B.r>.3?R:mix(K,I,smoothstep(.12,.62,lum)); c=mix(base*.28+K*.5,base,aa(.12,l)); }
  else if(k==5) c=mix(K,G,aa(.3,l)); else c=mix(K,mix(G,I,aa(.62,l)),aa(.34,l)); 
  float f=1.-exp(-max(d-120.,0.)*.00050); vec3 h=mix(vec3(.10,.10,.12),vec3(.50,.06,.05),smoothstep(.0,.9,f)); return mix(c,h,clamp(f*.92,0.,.9)); }
vec3 draw(int w,vec3 B,vec3 Nn,vec3 W,float sh,int k){ vec3 r=W-uCam; float d=length(r); vec3 V=r/d; vec3 c=w==0?haze0(hand0(B,Nn,W,sh,k,d),V,d,W.y):w==1?hand1(B,Nn,W,d,V,k):hand2(B,Nn,W,sh,k,d,V); return c; }
void put(vec3 c,vec3 Nn,float id){ oC=vec4(c,1.); oN=vec4(Nn*.5+.5,id); }
`;
const mk = (vs, fs, o, depth) => { const { uniforms = {}, defines = {}, cast, ...rest } = o; const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms, defines: depth ? { ...defines, DEPTH: 1 } : defines, vertexShader: COMMON + vs, fragmentShader: COMMON + (depth ? 'layout(location=0) out vec4 oC; void main(){ oC=vec4(1.); }' : FRAG + fs), ...rest }); Object.assign(m.uniforms, U, uniforms); return m; };
export function material(vs, fs, o = {}) { const m = mk(vs, fs, o, false); if (o.cast !== false) m.userData.depth = mk(vs, fs, { ...o, side: T.DoubleSide }, true); return m; }
