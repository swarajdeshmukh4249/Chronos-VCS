"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial, Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { COMMITS, hold } from "@/lib/hold";

const CHALK = "#f1efe7";

function quality() {
  if (typeof window === "undefined") return { low: false };
  const small = window.matchMedia("(max-width: 700px)").matches;
  const cores = navigator.hardwareConcurrency || 8;
  return { low: small || cores <= 4 };
}

/* Sky dome: dawn gradient with a low, soft sun behind the gate. Cools a little while rewinding. */
function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color("#93ab9f") },
          uMid: { value: new THREE.Color("#d7e0d5") },
          uBot: { value: new THREE.Color("#f1f0e4") },
          uHold: { value: 0 },
        },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
        fragmentShader: `
          uniform vec3 uTop, uMid, uBot; uniform float uHold; varying vec3 vP;
          void main(){
            float h = vP.y;
            vec3 c = mix(uBot, uMid, smoothstep(-.02, .16, h));
            c = mix(c, uTop, smoothstep(.16, .75, h));
            float s = max(dot(vP, normalize(vec3(0., .1, -1.))), 0.);
            c += vec3(1., .97, .9) * (pow(s, 1400.) * .55 + pow(s, 40.) * .16);
            c = mix(c, c * vec3(.84, .9, 1.04), uHold);
            gl_FragColor = vec4(c, 1.);
          }`,
      }),
    []
  );
  useFrame(() => {
    mat.uniforms.uHold.value = hold.value;
  });
  return (
    <mesh material={mat}>
      <sphereGeometry args={[90, 48, 24]} />
    </mesh>
  );
}

/* The gate: a half-sunk chalk ring with hour marks, like a clock face standing in water. */
function Gate() {
  const ticks = useMemo(() => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2), []);
  return (
    <group position={[0, 1.55, -5]}>
      <mesh>
        <torusGeometry args={[3.1, 0.42, 48, 128]} />
        <meshStandardMaterial color={CHALK} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <torusGeometry args={[2.52, 0.025, 8, 160]} />
        <meshStandardMaterial color="#1d241f" roughness={0.6} />
      </mesh>
      {ticks.map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * 2.72, Math.sin(a) * 2.72, 0.12]} rotation={[0, 0, a]}>
          <boxGeometry args={[i % 3 === 0 ? 0.34 : 0.18, 0.05, 0.05]} />
          <meshStandardMaterial color="#1d241f" />
        </mesh>
      ))}
    </group>
  );
}

/* Commit pillars: one line that splits into two branches and merges again, receding into the haze.
   Holding the mouse sinks them newest-first: time running backwards. */
type Pillar = { x: number; z: number; h: number; merge?: boolean };
function useHistory(): Pillar[] {
  return useMemo(() => {
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const out: Pillar[] = [];
    [-9, -11, -13].forEach((z) => out.push({ x: 0, z, h: 0.7 + rnd() * 1.1 }));
    for (let i = 0; i < 4; i++) {
      const t = i / 3, z = -15.5 - i * 2.6, x = 1.5 + Math.sin(t * Math.PI) * 1.6;
      out.push({ x: -x, z, h: 0.8 + rnd() * 1.6 });
      out.push({ x, z: z - 0.8, h: 0.8 + rnd() * 1.6 });
    }
    out.push({ x: 0, z: -26.5, h: 2.6, merge: true });
    [-30, -34].forEach((z) => out.push({ x: 0, z, h: 1 + rnd() * 1.4 }));
    return out.slice(0, COMMITS);
  }, []);
}

function Pillars() {
  const list = useHistory();
  const refs = useRef<(THREE.Group | null)[]>([]);
  const order = useMemo(() => {
    const idx = list.map((_, i) => i).sort((a, b) => list[a].z - list[b].z); // far first
    const rank = new Array(list.length);
    idx.forEach((v, r) => (rank[v] = r));
    return rank as number[];
  }, [list]);
  useFrame(() => {
    const n = list.length;
    list.forEach((p, i) => {
      const g = refs.current[i];
      if (!g) return;
      const k = THREE.MathUtils.clamp(hold.value * (n + 1) - order[i], 0, 1);
      const e = k * k * (3 - 2 * k);
      g.position.y = -e * (p.h + 0.3);
    });
  });
  return (
    <group>
      {list.map((p, i) => (
        <group key={i} ref={(el) => { refs.current[i] = el; }} position={[p.x, 0, p.z]}>
          <mesh position={[0, p.h / 2, 0]}>
            <boxGeometry args={[0.62, p.h, 0.62]} />
            <meshStandardMaterial color={CHALK} roughness={0.95} />
          </mesh>
          {p.merge && (
            <mesh position={[0, p.h + 0.06, 0]}>
              <boxGeometry args={[0.64, 0.12, 0.64]} />
              <meshStandardMaterial color="#ff4a2e" emissive="#ff4a2e" emissiveIntensity={0.6} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

/* Monoliths framing the view. */
function Monoliths() {
  return (
    <group>
      <mesh position={[-8.6, 4.2, -9]} rotation={[0, 0.35, 0]}>
        <boxGeometry args={[3.2, 8.4, 1.2]} />
        <meshStandardMaterial color={CHALK} roughness={0.95} />
      </mesh>
      <mesh position={[-6.2, 1.1, -3.5]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[1.6, 2.2, 1.6]} />
        <meshStandardMaterial color={CHALK} roughness={0.95} />
      </mesh>
      <group position={[8.2, 0, -12]} rotation={[0, -0.4, 0]}>
        <mesh position={[0, 6.2, 0]}><boxGeometry args={[4, 2.4, 1]} /><meshStandardMaterial color={CHALK} roughness={0.95} /></mesh>
        <mesh position={[-1.4, 2.5, 0]}><boxGeometry args={[1.2, 5, 1]} /><meshStandardMaterial color={CHALK} roughness={0.95} /></mesh>
        <mesh position={[1.4, 2.5, 0]}><boxGeometry args={[1.2, 5, 1]} /><meshStandardMaterial color={CHALK} roughness={0.95} /></mesh>
      </group>
      <mesh position={[5.4, 0.35, -2.6]} rotation={[0.2, 0.6, 0.1]}>
        <dodecahedronGeometry args={[0.9, 0]} />
        <meshStandardMaterial color="#e5e2d8" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

/* The crystal: an iridescent faceted gem floating in the gate. Holding shatters it outward. */
function Crystal() {
  const ref = useRef<THREE.Mesh>(null);
  const { geo, mat, u } = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 1).toNonIndexed();
    g.computeVertexNormals();
    const pos = g.attributes.position;
    const n = pos.count;
    const rnd = new Float32Array(n);
    const cen = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 3) {
      const r = Math.random();
      let cx = 0, cy = 0, cz = 0;
      for (let j = 0; j < 3; j++) { cx += pos.getX(i + j); cy += pos.getY(i + j); cz += pos.getZ(i + j); }
      for (let j = 0; j < 3; j++) {
        rnd[i + j] = r;
        cen[(i + j) * 3] = cx / 3; cen[(i + j) * 3 + 1] = cy / 3; cen[(i + j) * 3 + 2] = cz / 3;
      }
    }
    g.setAttribute("aRnd", new THREE.BufferAttribute(rnd, 1));
    g.setAttribute("aCen", new THREE.BufferAttribute(cen, 3));
    const uni = { uE: { value: 0 }, uT: { value: 0 } };
    const m = new THREE.MeshPhysicalMaterial({
      color: "#e4ecff", metalness: 0.55, roughness: 0.1, iridescence: 1, iridescenceIOR: 1.8,
      iridescenceThicknessRange: [140, 920], clearcoat: 1, clearcoatRoughness: 0.04,
      flatShading: true, envMapIntensity: 2.6, side: THREE.DoubleSide,
    });
    m.onBeforeCompile = (s) => {
      s.uniforms.uE = uni.uE;
      s.uniforms.uT = uni.uT;
      s.vertexShader =
        "attribute float aRnd;\nattribute vec3 aCen;\nuniform float uE;\nuniform float uT;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           float e = uE * (0.5 + aRnd * 1.5);
           vec3 dir = normalize(aCen);
           transformed = aCen + (transformed - aCen) * (1.0 - uE * 0.3) + dir * e * 1.5
             + vec3(0., sin(uT * 1.4 + aRnd * 6.283) * 0.09 * uE, 0.);`
        );
    };
    return { geo: g, mat: m, u: uni };
  }, []);
  useFrame((state, dt) => {
    const m = ref.current;
    if (!m) return;
    const h = hold.value;
    u.uE.value = h * h * (3 - 2 * h);
    u.uT.value = state.clock.elapsedTime;
    m.rotation.y += dt * (0.22 - h * 1.6); // spins backwards while rewinding
    m.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.25;
    m.position.y = 1.65 + Math.sin(state.clock.elapsedTime * 0.8) * 0.12;
  });
  return <mesh ref={ref} geometry={geo} material={mat} position={[0, 1.65, -4.6]} scale={1.2} />;
}

function Water({ low }: { low: boolean }) {
  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[220, 220]} />
      <MeshReflectorMaterial
        blur={[420, 120]} resolution={low ? 512 : 1024} mixBlur={1} mixStrength={1.6} mixContrast={1}
        roughness={0.55} depthScale={1.1} minDepthThreshold={0.4} maxDepthThreshold={1.4}
        color="#bfccc2" metalness={0.45} mirror={0.8}
      />
    </mesh>
  );
}

function Rig() {
  const { camera, size } = useThree();
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.fov = size.width < size.height ? 64 : size.width < 900 ? 52 : 42;
    c.updateProjectionMatrix();
  }, [camera, size]);
  useFrame((state, dt) => {
    hold.value += (hold.target - hold.value) * Math.min(1, dt * (hold.target > hold.value ? 1.1 : 2.4));
    const h = hold.value;
    const p = state.pointer;
    const cam = state.camera;
    cam.position.x += (p.x * 0.9 - cam.position.x) * 0.035;
    cam.position.y += (2.1 + p.y * 0.35 - h * 0.4 - cam.position.y) * 0.035;
    cam.position.z += (9.5 - h * 2.4 - cam.position.z) * 0.05;
    cam.lookAt(0, 0.75, -8);
  });
  return null;
}

export default function Scene({ active, onFail }: { active: boolean; onFail?: () => void }) {
  const { low } = useMemo(quality, []);
  return (
    <Canvas
      dpr={low ? [1, 1.4] : [1, 1.75]}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onFail?.(); });
      }}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 2.1, 9.5], fov: 42, near: 0.1, far: 200 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
    >
      <fog attach="fog" args={["#e0e7dd", 12, 58]} />
      <Sky />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#f2f5ee", "#9fb8a8", 0.7]} />
      <directionalLight position={[-6, 9, 5]} intensity={1.7} color="#fff5e8" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#7f968b"]} />
        <Lightformer form="rect" intensity={3} position={[0, 5, -9]} scale={[10, 4, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2.4} position={[-6, 1, -1]} rotation-y={Math.PI / 2} scale={[20, 0.8, 1]} color="#7fc4ff" />
        <Lightformer form="rect" intensity={2.4} position={[6, 1, 1]} rotation-y={-Math.PI / 2} scale={[20, 0.8, 1]} color="#ffb48a" />
        <Lightformer form="ring" intensity={2} position={[0, 3, 7]} scale={3} color="#ffffff" />
        <Lightformer form="rect" intensity={2.2} position={[0, -3, 2]} rotation-x={-Math.PI / 2} scale={[12, 3, 1]} color="#b9ffd9" />
        <Lightformer form="rect" intensity={1.8} position={[3, 6, 3]} scale={[4, 4, 1]} color="#f3b8ff" />
      </Environment>
      <Gate />
      <Crystal />
      <Pillars />
      <Monoliths />
      <Water low={low} />
      <Sparkles count={low ? 30 : 70} scale={[16, 6, 16]} position={[0, 3, -6]} size={2.2} speed={0.25} opacity={0.7} color="#ffffff" />
      <Rig />
    </Canvas>
  );
}
