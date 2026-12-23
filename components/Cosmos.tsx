"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";

/*
  Um único sistema de partículas que muda de forma conforme o scroll:
    0 esfera de energia (hero)
    1 hélice de DNA
    2 onda / horizonte
    3 buraco negro (vórtice)
    4 galáxia
  window.__s (0…4, fracionário) vem do Site.tsx. Cada partícula guarda a posição nas 5 formas
  e o shader mistura pelos pesos — a transição é a própria partícula viajando de uma forma pra outra.
*/
declare global { interface Window { __s?: number } }

const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

function build(n: number) {
  const s0 = new Float32Array(n * 3), s1 = new Float32Array(n * 3), s2 = new Float32Array(n * 3), s3 = new Float32Array(n * 3), s4 = new Float32Array(n * 3), rnd = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const r = Math.random();
    // esfera: normal unitária
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, q = Math.sqrt(1 - u * u);
    s0.set([q * Math.cos(th), u, q * Math.sin(th)], i * 3);
    // hélice: (ângulo, y, raio)
    const y = (Math.random() * 2 - 1) * 3.4;
    if (r < 0.62) s1.set([y * 1.55 + (Math.random() < 0.5 ? 0 : Math.PI), y, 0.9 + gauss() * 0.07], i * 3);
    else if (r < 0.8) { const yy = Math.round(y / 0.22) * 0.22; s1.set([yy * 1.55, yy, (Math.random() * 2 - 1) * 0.9], i * 3); }
    else s1.set([Math.random() * 6.283, y, 0.9 + Math.abs(gauss()) * 0.9], i * 3);
    // onda: (x, z, —) — densidade maior perto da crista
    s2.set([(Math.random() * 2 - 1) * 10, 1.4 - Math.pow(Math.random(), 2.2) * 7, 0], i * 3);
    // buraco negro: (raio, ângulo, altura)
    const rr = r < 0.12 ? 1.0 + Math.random() * 0.18 : 1.05 + Math.pow(Math.random(), 1.7) * 8;
    s3.set([rr, Math.random() * 6.283, gauss() * 0.03 * rr], i * 3);
    // galáxia: núcleo, 2 braços espirais e anel externo
    if (r < 0.22) { const gr = Math.pow(Math.random(), 2.5) * 0.55; s4.set([gr, Math.random() * 6.283, gauss() * 0.08], i * 3); }
    else if (r < 0.85) { const gr = 0.35 + Math.pow(Math.random(), 0.9) * 2.6; const arm = Math.random() < 0.5 ? 0 : Math.PI; s4.set([gr, arm + Math.log(gr) * 2.3 + gauss() * 0.32, gauss() * 0.04], i * 3); }
    else s4.set([3.15 + gauss() * 0.05, Math.random() * 6.283, gauss() * 0.02], i * 3);
    rnd.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
  }
  return { s0, s1, s2, s3, s4, rnd };
}

const vert = /* glsl */ `
uniform float uTime; uniform float uPx; uniform vec4 uW; uniform vec4 uV; uniform float uScroll; uniform float uVel; uniform vec2 uMouse; uniform float uDim;
attribute vec3 aS0; attribute vec3 aS1; attribute vec3 aS2; attribute vec3 aS3; attribute vec3 aS4; attribute vec4 aR;
varying vec3 vCol; varying float vA;
mat3 rx(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
mat3 ry(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
void main(){
  float t = uTime;
  vec3 CY = vec3(0.0, 0.76, 1.0), BL = vec3(0.08, 0.25, 1.0), WH = vec3(0.9, 0.96, 1.0), VI = vec3(0.55, 0.35, 1.0);

  // 0 — esfera de energia: superfície ondulando, borda brilhante, filamentos verticais
  vec3 n = aS0;
  // "voz" do núcleo: envelope de fala (sílabas rápidas dentro de frases lentas)
  float speak = (0.5 + 0.5 * sin(t * 6.3)) * (0.5 + 0.5 * sin(t * 2.7 + 1.3)) * smoothstep(-0.3, 0.6, sin(t * 0.8));
  float f = sin(n.x*5.0 + t*1.4) * sin(n.y*6.0 - t*1.1) * sin(n.z*4.0 + t*0.9);
  float ripple = sin(dot(n, vec3(0.3, 1.0, 0.2)) * 10.0 - t * 5.0) * speak;
  float fil = sin(atan(n.z, n.x) * 40.0 + n.y * 3.0 + t * 0.4);
  float spin0 = t*0.45 + uScroll*0.6;
  float breathe = 1.0 + sin(t * 1.3) * 0.025 + speak * 0.07;
  vec3 p0 = rx(sin(t*0.35)*0.25) * ry(spin0) * n * (2.65 + f*0.26 + ripple*0.12 + fil*0.03 + (aR.x-0.5)*0.05) * breathe;
  float rim = 1.0 - abs((ry(spin0) * n).z);
  float zap = pow(max(0.0, sin(atan(n.y, n.x) * 9.0 + t * 2.3) * sin(n.z * 7.0 - t * 1.7)), 8.0);
  vec3 c0 = mix(BL*0.6, mix(CY, WH, pow(rim,6.0)*0.6), smoothstep(0.3, 1.0, rim));
  c0 = mix(c0, VI, smoothstep(0.55, 1.0, n.y) * 0.7);
  float a0 = (0.05 + pow(rim, 4.0) * 1.0 + zap * rim * 0.9) * (0.65 + speak * 0.9) + max(0.0, ripple) * 0.25;
  float z0 = 1.0 + rim * 0.6;

  // 1 — hélice
  float ang = aS1.x + t * 1.1 + uScroll * 2.4;
  vec3 p1 = rx(0.12) * vec3(cos(ang) * aS1.z, aS1.y, sin(ang) * aS1.z) + (aR.xyz - 0.5) * 0.06;
  float front = 0.5 + 0.5 * sin(ang);
  vec3 c1 = mix(mix(BL, CY, front), WH, aR.w * 0.5 * front); float a1 = (abs(aS1.z) > 1.2 ? 0.35 : 0.95) * (0.45 + front * 0.75); float z1 = 1.0;

  // 2 — onda/horizonte
  float speedX = 0.9 + aR.w * 0.9;
  float x = mod(aS2.x + 10.0 + t * speedX, 20.0) - 10.0, zz = aS2.y + sin(t * 1.5 + aS2.x * 2.0) * 0.06;
  float yw = -0.028 * x * x + 0.3 * sin(x * 0.55 - t * 1.1 + uScroll * 1.2) + 0.18 * sin(zz * 1.4 + x * 0.35 - t * 1.6) + 0.06 * sin(x * 2.3 - t * 3.0) - 0.12 * (1.4 - zz);
  vec3 p2 = vec3(x, yw - 1.75, zz - 1.0);
  float crest = smoothstep(-1.6, 1.4, zz);
  vec3 c2 = mix(CY, mix(BL, VI, smoothstep(0.0, 9.0, x)), smoothstep(-6.0, 4.0, x));
  c2 = mix(c2 * 0.45, mix(c2, WH, 0.45), crest);
  float a2 = 0.12 + crest * 0.9; float z2 = 0.9 + crest * 0.5;

  // 3 — buraco negro: giro mais rápido perto do centro, disco inclinado
  float r3 = aS3.x < 1.2 ? aS3.x : 1.15 + mod(aS3.x - 1.15 - t * (0.25 + aR.w * 0.35), 8.0);
  float a3a = aS3.y + (t + uScroll * 1.5) * (1.8 / (r3 + 0.25));
  vec3 p3 = rx(0.95 + sin(t * 0.4) * 0.06) * vec3(cos(a3a) * r3, aS3.z * (1.0 + 0.5 * sin(t + a3a * 2.0)), sin(a3a) * r3);
  float inner = 1.0 - smoothstep(1.0, 3.2, r3);
  vec3 c3 = mix(BL * 0.8, mix(VI, WH, inner * 0.5), inner + 0.2);
  float flick = 0.75 + 0.25 * sin(t * 2.2 + a3a * 3.0) + 0.15 * sin(t * 0.9);
  float a3 = (0.1 + inner * 0.6) * flick * smoothstep(8.6, 6.5, r3); float z3 = 0.8 + inner * 0.7;

  // 4 — galáxia
  float a4a = aS4.y + (t * 2.0 + uScroll * 2.0) * 0.22 / (0.4 + aS4.x * 0.35);
  vec3 p4 = rx(0.3) * vec3(cos(a4a) * aS4.x, aS4.z, sin(a4a) * aS4.x) * 0.72;
  p4.y += 0.2;
  float core = 1.0 - smoothstep(0.0, 0.7, aS4.x);
  vec3 c4 = mix(mix(CY, VI, smoothstep(1.0, 2.8, aS4.x)), vec3(1.0, 0.85, 1.0), core);
  float a4 = 0.5 + core * 0.9; float z4 = 0.9 + core * 0.9;

  vec3 pos = p0 * uW.x + p1 * uW.y + p2 * uW.z + p3 * uW.w + p4 * uV.x;
  vCol = c0 * uW.x + c1 * uW.y + c2 * uW.z + c3 * uW.w + c4 * uV.x;
  vA = a0 * uW.x + a1 * uW.y + a2 * uW.z + a3 * uW.w + a4 * uV.x;
  float sz = z0 * uW.x + z1 * uW.y + z2 * uW.z + z3 * uW.w + z4 * uV.x;
  // durante a troca as partículas se espalham um pouco (sensação de "poeira em trânsito")
  float transit = 1.0 - max(max(max(uW.x, uW.y), max(uW.z, uW.w)), uV.x);
  pos = ry(transit * 2.2 * (0.5 + aR.w)) * pos;
  pos += (aR.xyz - 0.5) * transit * 2.6;
  pos *= 1.0 + uVel * 0.06 * (aR.w - 0.3);
  vec2 md = pos.xy - uMouse; float ml = length(md);
  pos.xy += normalize(md + 1e-4) * smoothstep(1.0, 0.0, ml) * 0.28;
  vA *= (1.0 - transit * 0.45) * (1.0 - uDim * 0.7);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * sz * (0.5 + aR.w) * (1.0 + abs(uVel) * 0.15) / -mv.z;
}`;
const frag = /* glsl */ `
varying vec3 vCol; varying float vA;
void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d); gl_FragColor = vec4(vCol, a * vA); }`;

function Particles() {
  const n = typeof window !== "undefined" && window.innerWidth < 768 ? 26000 : 62000;
  const geo = useMemo(() => {
    const b = build(n), g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(b.s0, 3));
    g.setAttribute("aS0", new THREE.BufferAttribute(b.s0, 3));
    g.setAttribute("aS1", new THREE.BufferAttribute(b.s1, 3));
    g.setAttribute("aS2", new THREE.BufferAttribute(b.s2, 3));
    g.setAttribute("aS3", new THREE.BufferAttribute(b.s3, 3));
    g.setAttribute("aS4", new THREE.BufferAttribute(b.s4, 3));
    g.setAttribute("aR", new THREE.BufferAttribute(b.rnd, 4));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
    return g;
  }, [n]);
  const { gl } = useThree();
  const uni = useMemo(() => ({ uTime: { value: 0 }, uPx: { value: 30 * Math.min(gl.getPixelRatio(), 2) }, uW: { value: new THREE.Vector4(1, 0, 0, 0) }, uV: { value: new THREE.Vector4(0, 0, 0, 0) }, uScroll: { value: 0 }, uVel: { value: 0 }, uMouse: { value: new THREE.Vector2(99, 99) }, uDim: { value: 0 } }), [gl]);
  // material criado à mão: assim os uniforms são exatamente o objeto `uni` (o JSX clonava e o tempo não chegava ao shader)
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), [uni]);
  const group = useRef<THREE.Group>(null);
  const hole = useRef<THREE.Mesh>(null);
  const sm = useRef(0);
  if (typeof window !== "undefined") window.addEventListener("pointermove", () => { (window as unknown as { __moved?: boolean }).__moved = true; }, { once: true });
  const sc = useRef({ y: 0, v: 0, last: 0 });
  useFrame((st, dt) => {
    sm.current += ((window.__s ?? 0) - sm.current) * (1 - Math.pow(0.002, dt));
    const s = sm.current;
    const w = [0, 1, 2, 3, 4].map((k) => Math.max(0, 1 - Math.abs(s - k)));
    uni.uW.value.set(w[0], w[1], w[2], w[3]); uni.uV.value.set(w[4], 0, 0, 0);
    uni.uTime.value = st.clock.elapsedTime;
    const target = scrollY / innerHeight, c = sc.current;
    const ny = c.y + (target - c.y) * (1 - Math.pow(0.003, dt));
    c.v += ((ny - c.y) / Math.max(dt, 0.001) - c.v) * 0.1; c.y = ny;
    uni.uDim.value += (((window as unknown as { __dim?: number }).__dim ?? 0) - uni.uDim.value) * (1 - Math.pow(0.05, dt));
    uni.uScroll.value = c.y; uni.uVel.value = Math.max(-3, Math.min(3, c.v));
    const hh = Math.tan((45 / 2) * Math.PI / 180) * 8;
    if ((window as unknown as { __moved?: boolean }).__moved) uni.uMouse.value.set(st.pointer.x * hh * st.viewport.aspect, st.pointer.y * hh);
    if (hole.current) hole.current.scale.setScalar(Math.max(0.001, THREE.MathUtils.smoothstep(w[3], 0.55, 1)));
    if (group.current) {
      group.current.rotation.y += (st.pointer.x * 0.18 - group.current.rotation.y) * 0.04;
      group.current.rotation.x += (-st.pointer.y * 0.1 - group.current.rotation.x) * 0.04;
    }
  });
  return (
    <group ref={group}>
      <mesh ref={hole}><sphereGeometry args={[0.93, 48, 48]} /><meshBasicMaterial color="#000000" /></mesh>
      <points geometry={geo} frustumCulled={false}>
        <primitive object={mat} attach="material" />
      </points>
    </group>
  );
}

/* fundo de estrelas fixo */
function Stars() {
  const geo = useMemo(() => {
    const n = 2600, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      p.set([(Math.random() - 0.5) * 60, (Math.random() - 0.5) * 36, -8 - Math.random() * 30], i * 3);
      const k = Math.random(); c.set(k < 0.7 ? [0.8, 0.88, 1] : k < 0.9 ? [0.3, 0.75, 1] : [0.7, 0.5, 1], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g;
  }, []);
  const ref = useRef<THREE.Points>(null);
  useFrame((st) => { if (ref.current) { ref.current.position.y = (window.__s ?? 0) * 1.2; ref.current.rotation.z = st.clock.elapsedTime * 0.003; } });
  return <points ref={ref} geometry={geo}><pointsMaterial size={0.07} vertexColors transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
}

export default function Cosmos() {
  return (
    // altura em lvh: a cena não muda de tamanho quando a barra do navegador do celular some/aparece
    <div className="fixed inset-x-0 top-0 h-[100lvh]">
    <Canvas dpr={window.innerWidth < 768 ? [1, 1.25] : [1, 1.75]} camera={{ position: [0, 0, 8], fov: 45 }} gl={{ antialias: false, powerPreference: "high-performance" }}>
      <color attach="background" args={["#05060a"]} />
      <Stars />
      <Particles />
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.85} luminanceThreshold={0.22} luminanceSmoothing={0.4} mipmapBlur />
        <Vignette eskil={false} offset={0.25} darkness={0.75} />
      </EffectComposer>
    </Canvas>
    </div>
  );
}
