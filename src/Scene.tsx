import {
  Component,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";
export type View =
  "exterior" | "transparent" | "chassis" | "electrical" | "thermal";
type Props = {
  kind?: "vehicle" | "battery" | "motor";
  view?: View;
  color?: string;
  explode?: number;
  level?: string;
  selected?: number;
  onSelect?: (n: number) => void;
  stage?: number;
  reset?: number;
  wheel?: string;
  finish?: string;
  angle?: string;
  flow?: boolean;
  reverse?: boolean;
  station?: boolean;
  motorSpeed?: number;
};
function Loft({
  rings,
  color,
  glass = false,
  opacity = 1,
  roughness = 0.27,
}: {
  rings: number[][];
  color: string;
  glass?: boolean;
  opacity?: number;
  roughness?: number;
}) {
  const geo = useMemo(() => {
    const points: number[] = [],
      indices: number[] = [];
    const count = 32;
    rings.forEach(([x, low, high, width]) => {
      for (let j = 0; j < count; j++) {
        const t = (j / count) * Math.PI * 2;
        points.push(
          x,
          low + ((high - low) * (Math.sin(t) + 1)) / 2,
          width * Math.cos(t),
        );
      }
    });
    for (let i = 0; i < rings.length - 1; i++)
      for (let j = 0; j < count; j++) {
        const a = i * count + j,
          b = i * count + ((j + 1) % count),
          c = a + count,
          d = b + count;
        indices.push(a, b, c, b, d, c);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, [rings]);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshPhysicalMaterial
        color={color}
        metalness={glass ? 0.25 : 0.65}
        roughness={glass ? 0.12 : roughness}
        clearcoat={1}
        clearcoatRoughness={0.15}
        transparent={opacity < 1 || glass}
        opacity={glass ? Math.min(opacity, 0.92) : opacity}
        side={THREE.DoubleSide}
        depthWrite={opacity > 0.5}
      />
    </mesh>
  );
}
function Box({
  position,
  size,
  color = "#a5acad",
  opacity = 1,
  onClick,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
  opacity?: number;
  onClick?: () => void;
}) {
  return (
    <RoundedBox
      args={size}
      radius={0.035}
      smoothness={2}
      position={position}
      castShadow
      receiveShadow
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      <meshStandardMaterial
        color={color}
        metalness={0.6}
        roughness={0.36}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </RoundedBox>
  );
}
function Cable({
  points,
  color = "#c7f432",
}: {
  points: THREE.Vector3[];
  color?: string;
}) {
  const geometry = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points),
        36,
        0.018,
        6,
        false,
      ),
    [points],
  );
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.35}
      />
    </mesh>
  );
}
function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}
function Flow({ reverse = false }: { reverse?: boolean }) {
  const reduced = useReducedMotion();
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    group.current?.children.forEach((p, i) => {
      p.position.x =
        (((((reduced ? 0 : clock.elapsedTime) * (reverse ? -1 : 1) * 0.65 +
          i * 0.34) %
          2.7) +
          2.7) %
          2.7) -
        1.35;
    });
  });
  return (
    <group ref={group}>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh
          key={i}
          position={[i * 0.34 - 1.35, 0.66, 0.57]}
          rotation={[0, 0, reverse ? Math.PI / 2 : -Math.PI / 2]}
        >
          <coneGeometry args={[0.045, 0.13, 3]} />
          <meshBasicMaterial color="#c7f432" />
        </mesh>
      ))}
    </group>
  );
}
const bodyRings = [
  [-2.53, 0.74, 0.78, 0.1],
  [-2.4, 0.59, 0.98, 0.72],
  [-2.05, 0.53, 1.08, 0.94],
  [-1.35, 0.52, 1.15, 1],
  [-0.45, 0.54, 1.15, 0.99],
  [0.7, 0.56, 1.17, 1],
  [1.7, 0.59, 1.14, 0.98],
  [2.3, 0.66, 1.02, 0.83],
  [2.48, 0.77, 0.87, 0.35],
];
const roofRings = [
  [-1.3, 1.06, 1.1, 0.71],
  [-0.62, 1.06, 1.72, 0.79],
  [0.05, 1.08, 1.83, 0.79],
  [0.75, 1.09, 1.76, 0.76],
  [1.48, 1.09, 1.18, 0.75],
];
function Vehicle({
  view = "exterior",
  color = "#aeb6ae",
  onSelect,
  stage = 0,
  wheel = "Aero",
  finish = "Satin",
  flow = false,
  reverse = false,
  station = false,
}: Props) {
  const exterior = view === "exterior",
    transparent = view === "transparent";
  const showBody = exterior || transparent;
  const opacity = transparent ? 0.16 : 1;
  return (
    <group position={[0, -0.03, 0]}>
      {station && (
        <group>
          <Box
            position={[-2.1, 0.78, -1.75]}
            size={[0.42, 1.55, 0.35]}
            color="#687b60"
          />
          <Box
            position={[-2.1, 1.15, -1.55]}
            size={[0.25, 0.32, 0.025]}
            color="#c7f432"
          />
          <Cable
            points={[
              new THREE.Vector3(-2.1, 0.9, -1.55),
              new THREE.Vector3(-2.5, 0.3, -1.25),
              new THREE.Vector3(-1.8, 0.65, -0.8),
            ]}
          />
        </group>
      )}
      <Box position={[0, 0.32, 0]} size={[3.65, 0.16, 1.64]} color="#333b3c" />
      {Array.from({ length: 8 }, (_, i) => (
        <Box
          key={i}
          position={[
            -1.38 + Math.floor(i / 2) * 0.91,
            0.47,
            (i % 2 ? 1 : -1) * 0.43,
          ]}
          size={[0.82, 0.18, 0.75]}
          color={
            view === "thermal"
              ? ["#4679b1", "#608c9b", "#bc9d5b", "#bf7748"][Math.floor(i / 2)]
              : stage === 1
                ? "#c7f432"
                : "#697f65"
          }
          onClick={() => onSelect?.(0)}
        />
      ))}
      <Box
        position={[1.64, 0.51, 0]}
        size={[0.55, 0.39, 0.7]}
        color={stage === 4 ? "#c7f432" : "#a4abad"}
        onClick={() => onSelect?.(1)}
      />
      <Box
        position={[1.1, 0.66, 0]}
        size={[0.4, 0.2, 0.55]}
        color={stage === 3 ? "#c7f432" : "#728185"}
        onClick={() => onSelect?.(2)}
      />
      <Box
        position={[-1.78, 0.54, 0]}
        size={[0.39, 0.28, 0.62]}
        color={stage === 0 ? "#c7f432" : "#899599"}
        onClick={() => onSelect?.(3)}
      />
      <Box
        position={[-1.22, 0.59, 0.51]}
        size={[0.31, 0.19, 0.27]}
        color="#718284"
        onClick={() => onSelect?.(5)}
      />
      <Box
        position={[-2.03, 0.62, 0]}
        size={[0.08, 0.35, 1.12]}
        color="#7f9193"
        onClick={() => onSelect?.(4)}
      />
      {[-0.84, 0.84].map((z) => (
        <Box
          key={z}
          position={[0, 0.38, z]}
          size={[4.05, 0.14, 0.08]}
          color="#687371"
        />
      ))}
      <Box
        position={[-1.15, 0.63, -0.55]}
        size={[0.27, 0.1, 0.24]}
        color={stage === 2 ? "#c7f432" : "#b7a570"}
        onClick={() => onSelect?.(5)}
      />
      <Box
        position={[1.93, 0.5, 0]}
        size={[0.25, 0.26, 0.3]}
        color="#b0b5b5"
        onClick={() => onSelect?.(6)}
      />
      {[-1.58, 1.65].map((x) => (
        <group key={x}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[x, 0.47, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 1.9, 12]} />
            <meshStandardMaterial
              color="#858c8c"
              metalness={0.8}
              roughness={0.3}
            />
          </mesh>
          {[-1, 1].map((z) => (
            <group
              key={z}
              position={[x, 0.48, z * 0.96]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <mesh castShadow>
                <cylinderGeometry args={[0.47, 0.47, 0.25, 48]} />
                <meshStandardMaterial color="#161a1b" roughness={0.85} />
              </mesh>
              <mesh position={[0, z * 0.14, 0]} rotation={[0, 0, 0]}>
                <cylinderGeometry args={[0.34, 0.34, 0.025, 48]} />
                <meshStandardMaterial
                  color="#303839"
                  metalness={0.85}
                  roughness={0.28}
                />
              </mesh>
              {Array.from({ length: wheel === "Aero" ? 5 : 10 }, (_, i) => (
                <mesh
                  key={i}
                  position={[
                    Math.sin((i * Math.PI * 2) / (wheel === "Aero" ? 5 : 10)) *
                      0.18,
                    z * 0.163,
                    Math.cos((i * Math.PI * 2) / (wheel === "Aero" ? 5 : 10)) *
                      0.18,
                  ]}
                  rotation={[
                    0,
                    (i * Math.PI * 2) / (wheel === "Aero" ? 5 : 10),
                    0,
                  ]}
                >
                  <boxGeometry args={[0.07, 0.028, 0.3]} />
                  <meshStandardMaterial
                    color="#adb7b3"
                    metalness={0.85}
                    roughness={0.27}
                  />
                </mesh>
              ))}
              <mesh position={[0, z * 0.18, 0]}>
                <cylinderGeometry args={[0.095, 0.095, 0.03, 24]} />
                <meshStandardMaterial
                  color="#858f8c"
                  metalness={0.8}
                  roughness={0.25}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      {!exterior && (
        <>
          <Cable
            points={[
              new THREE.Vector3(-1.8, 0.65, 0.55),
              new THREE.Vector3(-1, 0.65, 0.57),
              new THREE.Vector3(0.85, 0.65, 0.57),
              new THREE.Vector3(1.2, 0.7, 0),
            ]}
            color={view === "thermal" ? "#527dff" : "#c7f432"}
          />
          <Cable
            points={[
              new THREE.Vector3(-1.8, 0.39, -0.7),
              new THREE.Vector3(0, 0.39, -0.75),
              new THREE.Vector3(1.7, 0.6, -0.5),
            ]}
            color="#527dff"
          />
        </>
      )}
      {flow && <Flow reverse={reverse || stage === 7} />}
      {showBody && (
        <>
          <Loft
            rings={bodyRings}
            color={color}
            opacity={opacity}
            roughness={finish === "Gloss" ? 0.13 : 0.36}
          />
          <Loft rings={roofRings} color="#263638" glass opacity={opacity} />
          <Box
            position={[-2.37, 0.94, 0]}
            size={[0.045, 0.045, 1.42]}
            color="#edf7e9"
            opacity={opacity}
          />
          <Box
            position={[2.35, 0.94, 0]}
            size={[0.04, 0.034, 1.4]}
            color="#d75a42"
            opacity={opacity}
          />
          {[-1, 1].map((z) => (
            <group key={z}>
              <Box
                position={[-0.48, 1.43, z * 0.75]}
                size={[0.035, 0.52, 0.025]}
                color={color}
                opacity={opacity}
              />
              <Box
                position={[0.64, 1.43, z * 0.75]}
                size={[0.045, 0.52, 0.025]}
                color={color}
                opacity={opacity}
              />
              <Box
                position={[0.2, 0.97, z * 0.97]}
                size={[0.25, 0.025, 0.02]}
                color="#313a39"
                opacity={opacity}
              />
              <Box
                position={[-0.67, 1.18, z * 1.02]}
                size={[0.24, 0.1, 0.16]}
                color={color}
                opacity={opacity}
              />
            </group>
          ))}
        </>
      )}
    </group>
  );
}
function Cells({ lift = 0 }: { lift?: number }) {
  const body = useRef<THREE.InstancedMesh>(null);
  const caps = useRef<THREE.InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    const matrix = new THREE.Matrix4();
    for (let j = 0; j < 18; j++) {
      const x = -0.29 + Math.floor(j / 6) * 0.29,
        z = -0.35 + (j % 6) * 0.14;
      matrix.makeTranslation(x, 0.16 + lift, z);
      body.current?.setMatrixAt(j, matrix);
      matrix.makeTranslation(x, 0.315 + lift, z);
      caps.current?.setMatrixAt(j, matrix);
    }
    if (body.current) body.current.instanceMatrix.needsUpdate = true;
    if (caps.current) caps.current.instanceMatrix.needsUpdate = true;
    invalidate();
  }, [lift, invalidate]);
  return (
    <>
      <instancedMesh ref={body} args={[undefined, undefined, 18]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.3, 16]} />
        <meshStandardMaterial
          color="#a8b3ae"
          metalness={0.7}
          roughness={0.28}
        />
      </instancedMesh>
      <instancedMesh ref={caps} args={[undefined, undefined, 18]}>
        <cylinderGeometry args={[0.037, 0.037, 0.02, 12]} />
        <meshStandardMaterial color="#c7f432" metalness={0.5} roughness={0.3} />
      </instancedMesh>
    </>
  );
}
function Battery({
  explode = 0,
  level = "Pack",
  selected = 0,
  onSelect,
}: Props) {
  const e = explode;
  return (
    <group scale={level === "Cell" ? 1.8 : level === "Module" ? 1.4 : 1}>
      {level === "Pack" && (
        <>
          <Box
            position={[0, -0.12, 0]}
            size={[3.8, 0.16, 2.15]}
            color="#8e9998"
          />
          <Box
            position={[0, 0.22 + e * 1.7, 0]}
            size={[3.8, 0.07, 2.15]}
            color="#b3bcb6"
            opacity={0.35}
          />
          <Box
            position={[0, -0.22 - e * 0.5, 0]}
            size={[3.55, 0.035, 1.9]}
            color="#527dff"
          />
          <Box
            position={[-1.65, 0.22 + e * 0.4, 0]}
            size={[0.14, 0.08, 1.9]}
            color="#b88d55"
          />
          <Box
            position={[1.65, 0.22 + e * 0.4, 0]}
            size={[0.14, 0.08, 1.9]}
            color="#b88d55"
          />
          <Box
            position={[1.85, 0.23 + e * 0.5, 0]}
            size={[0.18, 0.12, 0.5]}
            color="#395444"
          />
        </>
      )}
      {Array.from({ length: level === "Pack" ? 8 : 1 }, (_, i) => {
        const x = level === "Pack" ? -1.35 + Math.floor(i / 2) * 0.9 : 0,
          z = level === "Pack" ? (i % 2 ? 1 : -1) * 0.51 : 0;
        return (
          <group
            key={i}
            position={[x, 0.13 + e * 0.55, z]}
            onClick={(ev) => {
              ev.stopPropagation();
              onSelect?.(i);
            }}
          >
            <Box
              position={[0, 0, 0]}
              size={[0.82, 0.13, 0.9]}
              color={i === selected ? "#c7f432" : "#495852"}
            />
            {level !== "Cell" && <Cells lift={e * 0.12} />}
            {Array.from({ length: level === "Cell" ? 1 : 0 }, (_, j) => (
              <group
                key={j}
                position={
                  level === "Cell"
                    ? [0, 0, 0]
                    : [
                        -0.29 + Math.floor(j / 6) * 0.29,
                        0.16 + e * 0.12,
                        -0.35 + (j % 6) * 0.14,
                      ]
                }
              >
                <mesh castShadow>
                  <cylinderGeometry
                    args={[
                      level === "Cell" ? 0.25 : 0.06,
                      level === "Cell" ? 0.25 : 0.06,
                      level === "Cell" ? 0.9 : 0.3,
                      20,
                    ]}
                  />
                  <meshStandardMaterial
                    color={level === "Cell" ? "#aebbaa" : "#a8b3ae"}
                    metalness={0.7}
                    roughness={0.28}
                  />
                </mesh>
                <mesh position={[0, level === "Cell" ? 0.46 : 0.155, 0]}>
                  <cylinderGeometry
                    args={[
                      level === "Cell" ? 0.16 : 0.037,
                      level === "Cell" ? 0.16 : 0.037,
                      0.02,
                      16,
                    ]}
                  />
                  <meshStandardMaterial
                    color="#c7f432"
                    metalness={0.5}
                    roughness={0.3}
                  />
                </mesh>
                {level === "Cell" &&
                  ["#b78d52", "#c7f432", "#e7e6dd", "#527dff"].map((c, k) => (
                    <mesh key={c} position={[(k + 1) * e * 0.32, 0, 0]}>
                      <cylinderGeometry
                        args={[
                          0.245 - k * 0.05,
                          0.245 - k * 0.05,
                          0.87,
                          24,
                          1,
                          true,
                          0,
                          Math.PI,
                        ]}
                      />
                      <meshStandardMaterial color={c} side={THREE.DoubleSide} />
                    </mesh>
                  ))}
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
}
function Motor({ explode = 0, motorSpeed = 1200 }: Props) {
  const rotor = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  useFrame((_, dt) => {
    if (rotor.current && !reduced)
      rotor.current.rotation.z += (dt * 0.7 * motorSpeed) / 1200;
  });
  return (
    <group rotation={[0, 0.4, 0]}>
      <mesh position={[0, 0, -explode]}>
        <torusGeometry args={[0.9, 0.22, 16, 48]} />
        <meshStandardMaterial color="#727e7f" metalness={0.8} roughness={0.3} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh
          key={i}
          position={[
            Math.sin((i * Math.PI) / 6) * 0.75,
            Math.cos((i * Math.PI) / 6) * 0.75,
            0,
          ]}
          rotation={[0, 0, (-i * Math.PI) / 6]}
        >
          <boxGeometry args={[0.22, 0.33, 0.7]} />
          <meshStandardMaterial
            color="#b57a44"
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>
      ))}
      <group ref={rotor} position={[0, 0, explode]}>
        <mesh position={[0.62, 0, 0.44]}>
          <boxGeometry args={[0.8, 0.025, 0.025]} />
          <meshBasicMaterial color="#c7f432" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.49, 0.49, 0.65, 36]} />
          <meshStandardMaterial
            color="#adb7b5"
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => (
          <Box
            key={i}
            position={[
              Math.sin((i * Math.PI) / 4) * 0.48,
              Math.cos((i * Math.PI) / 4) * 0.48,
              0,
            ]}
            size={[0.16, 0.14, 0.52]}
            color={i % 2 ? "#527dff" : "#c7f432"}
          />
        ))}
      </group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 2.1 + explode, 24]} />
        <meshStandardMaterial color="#d4d7d2" metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
}
function Camera({
  angle = "Perspective",
  reset = 0,
}: {
  angle?: string;
  reset?: number;
}) {
  const ref = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const reduced = useReducedMotion();
  const destination = useRef<THREE.Vector3 | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const pos =
      angle === "Side"
        ? [-0.1, 1.7, 7]
        : angle === "Top"
          ? [0.01, 8.2, 0.01]
          : angle === "Rear"
            ? [4.7, 2.3, -4.7]
            : [-4.7, 2.3, 4.7];
    const fit = Math.max(1, 1.9 / (size.width / Math.max(1, size.height)));
    destination.current = new THREE.Vector3(
      ...(pos as [number, number, number]),
    ).multiplyScalar(fit);
    if (reduced) c.object.position.copy(destination.current);
    c.target.set(0, 0.6, 0);
    c.update();
    invalidate();
  }, [angle, reset, size.width, size.height, reduced, invalidate]);
  useFrame((_, dt) => {
    const c = ref.current,
      d = destination.current;
    if (!c || !d) return;
    if (c.object.position.distanceTo(d) < 0.01) {
      c.object.position.copy(d);
      destination.current = null;
    } else {
      c.object.position.lerp(d, 1 - Math.exp(-dt * 5));
      invalidate();
    }
    c.update();
  });
  return (
    <OrbitControls
      ref={ref}
      enablePan={false}
      minDistance={3.6}
      maxDistance={22}
      minPolarAngle={0.05}
      maxPolarAngle={Math.PI / 2.05}
      target={[0, 0.6, 0]}
      onStart={() => {
        destination.current = null;
      }}
      makeDefault
    />
  );
}
export default function Scene(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const reduced = useReducedMotion();
  const [supported] = useState(() => {
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      return false;
    }
  });
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { rootMargin: "0px" },
    );
    if (host.current) observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      className="scene"
      ref={host}
      role="img"
      aria-label={
        props.kind === "battery"
          ? "Interactive conceptual battery assembly. Use the controls to separate its housing, modules and cooling plate."
          : "Interactive original V1 concept vehicle. Drag to rotate; scroll to zoom. Battery underfloor, motor and inverter at rear."
      }
    >
      {supported && active ? (
        <SceneBoundary>
          <Canvas
            shadows
            dpr={[1, 1.5]}
            frameloop={
              !reduced &&
              (props.flow || (props.kind === "motor" && props.motorSpeed !== 0))
                ? "always"
                : "demand"
            }
            camera={{ position: [-4.7, 2.3, 4.7], fov: 25 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            }}
          >
            <ambientLight intensity={0.8} />
            <directionalLight
              position={[-3, 7, 4]}
              intensity={3}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <Suspense fallback={null}>
              <Environment resolution={128}>
                <Lightformer
                  position={[0, 5, -3]}
                  rotation={[Math.PI / 2, 0, 0]}
                  scale={[10, 6, 1]}
                  intensity={3}
                />
                <Lightformer
                  position={[-4, 3, 2]}
                  rotation={[0, Math.PI / 2, 0]}
                  scale={[7, 3, 1]}
                  intensity={4}
                />
                <Lightformer
                  position={[3, 1, -4]}
                  scale={[8, 2, 1]}
                  intensity={2}
                />
              </Environment>
              {props.kind === "battery" ? (
                <Battery {...props} />
              ) : props.kind === "motor" ? (
                <Motor {...props} />
              ) : (
                <Vehicle {...props} />
              )}
              <ContactShadows
                position={[0, -0.04, 0]}
                opacity={0.43}
                scale={13}
                blur={2.5}
                far={4}
                resolution={256}
                frames={1}
              />
              <Camera angle={props.angle} reset={props.reset} />
            </Suspense>
          </Canvas>
        </SceneBoundary>
      ) : (
        <div className="fallback">
          <svg viewBox="0 0 640 280" aria-hidden="true">
            <path
              d="M62 172 105 134 204 117 277 64 399 70 467 123 563 143 590 185 552 207H95Z"
              fill="#a6b2a6"
            />
            <path d="m217 119 69-44 105 5 59 45Z" fill="#283a39" />
            <circle cx="165" cy="202" r="37" fill="#242b2b" />
            <circle cx="492" cy="202" r="37" fill="#242b2b" />
            <path d="M213 197H447" stroke="#c7f432" strokeWidth="12" />
          </svg>
          <p>
            {supported
              ? "Preparing the studio…"
              : "Concept overview · 3D requires WebGL. All engineering explanations and calculators remain available."}
          </p>
        </div>
      )}
    </div>
  );
}
class SceneBoundary extends Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="fallback">
        <p>
          3D studio unavailable on this device. Explore the conceptual
          architecture in the text panels, or{" "}
          <a href="/assets/architecture.svg">open the static energy diagram</a>.
          Calculators remain available.
        </p>
      </div>
    ) : (
      this.props.children
    );
  }
}
