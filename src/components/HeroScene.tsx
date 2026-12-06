import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

function starShape(R: number, n = 8, q = 3) {
  const r = (R * Math.cos((Math.PI * q) / n)) / Math.cos((Math.PI * (q - 1)) / n);
  const s = new THREE.Shape();
  for (let i = 0; i < 2 * n; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2;
    const rad = i % 2 === 0 ? R : r;
    const x = rad * Math.cos(a), y = rad * Math.sin(a);
    i === 0 ? s.moveTo(x, y) : s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

function Tile({ R, color, depth, z, rot = 0 }: { R: number; color: string; depth: number; z: number; rot?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(starShape(R), {
      depth, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 2,
    });
    g.center();
    return g;
  }, [R, depth]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 25), [geo]);
  return (
    <group position={[0, 0, z]} rotation={[0, 0, rot]}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={color} metalness={0.1} roughness={0.45} emissive={color} emissiveIntensity={0.18} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#0B0B0C" transparent opacity={0.55} />
      </lineSegments>
    </group>
  );
}

function Scene() {
  const g = useRef<THREE.Group>(null!);
  useFrame((state, delta) => {
    const t = g.current;
    t.rotation.z += delta * 0.1;
    t.rotation.x = THREE.MathUtils.lerp(t.rotation.x, -state.pointer.y * 0.45, 0.05);
    t.rotation.y = THREE.MathUtils.lerp(t.rotation.y, state.pointer.x * 0.55, 0.05);
  });
  return (
    <group ref={g}>
      <Tile R={1.7} color="#F0AE45" depth={0.22} z={0} />
      <Tile R={1.05} color="#1F3A93" depth={0.2} z={0.2} rot={Math.PI / 8} />
      <Tile R={0.42} color="#FAFAF7" depth={0.16} z={0.38} />
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5.4], fov: 38 }} gl={{ antialias: true, alpha: true }}>
      <hemisphereLight args={['#fff7e6', '#1F3A93', 0.9]} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <directionalLight position={[-4, -2, 2]} intensity={0.6} color="#9fb4ff" />
      <Scene />
    </Canvas>
  );
}
