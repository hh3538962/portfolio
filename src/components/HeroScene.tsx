import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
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

function Tile({ R, color, depth, rot = 0, layer, hover, born }: { R: number; color: string; depth: number; rot?: number; layer: number; hover: React.MutableRefObject<number>; born: number }) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(starShape(R), {
      depth, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 2,
    });
    g.center();
    return g;
  }, [R, depth]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 25), [geo]);
  const ref = useRef<THREE.Group>(null!);
  useFrame((state) => {
    // Intro: each layer flies in from depth, one after another
    const t = Math.min(Math.max((state.clock.elapsedTime - born - layer * 0.18) / 1.1, 0), 1);
    const e = 1 - Math.pow(1 - t, 4);
    // Hover: layers separate like an exploded diagram
    const zRest = layer * 0.2, zOpen = layer * 0.75;
    ref.current.position.z = THREE.MathUtils.lerp(-6, zRest + (zOpen - zRest) * hover.current, e);
    ref.current.rotation.z = rot + (1 - e) * Math.PI * (layer % 2 ? -1 : 1);
    ref.current.scale.setScalar(0.4 + 0.6 * e);
  });
  return (
    <group ref={ref}>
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
  const hover = useRef(0);
  const target = useRef(0);
  const spin = useRef(0);
  // Touch screens tilt with a finger drag or by tilting the phone; a mouse uses the pointer as before
  const tilt = useRef({ x: 0, y: 0 });
  const touch = useRef(false);
  useEffect(() => {
    const el = document.querySelector<HTMLElement>('[data-hero-stage]');
    if (!el) return;
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    let dragging = false;
    const on = () => (target.current = 1);
    const off = () => { target.current = 0; dragging = false; };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      touch.current = dragging = true;
      const r = el.getBoundingClientRect();
      tilt.current.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1);
      tilt.current.y = clamp(1 - ((e.clientY - r.top) / r.height) * 2);
    };
    const orient = (e: DeviceOrientationEvent) => {
      if (dragging || e.gamma == null || e.beta == null) return;
      touch.current = true;
      tilt.current.x = clamp(e.gamma / 35);
      tilt.current.y = clamp((45 - e.beta) / 35); // a phone is usually held at about 45 degrees
    };
    const D = (window as any).DeviceOrientationEvent;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    // iOS only gives motion data after a tap asks for it; other phones send it straight away
    const ask = () => D.requestPermission().then((s: string) => s === 'granted' && window.addEventListener('deviceorientation', orient)).catch(() => {});
    if (coarse && D?.requestPermission) el.addEventListener('pointerup', ask, { once: true });
    else if (coarse && D) window.addEventListener('deviceorientation', orient);
    el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off);
    el.addEventListener('pointercancel', off); el.addEventListener('pointermove', move);
    return () => {
      el.removeEventListener('pointerenter', on); el.removeEventListener('pointerleave', off);
      el.removeEventListener('pointercancel', off); el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', ask);
      window.removeEventListener('deviceorientation', orient);
    };
  }, []);
  useFrame((state, dt) => {
    const delta = Math.min(dt, 0.1); // no jump after a pause off screen
    hover.current = THREE.MathUtils.lerp(hover.current, target.current, 0.06);
    // Scroll: the star spins faster, tilts and sinks away as you leave the hero
    const p = Math.min(window.scrollY / (window.innerHeight * 0.9), 1);
    spin.current += delta * (0.1 + p * 1.4);
    const px = touch.current ? tilt.current.x : state.pointer.x;
    const py = touch.current ? tilt.current.y : state.pointer.y;
    const t = g.current;
    t.rotation.z = spin.current;
    t.rotation.x = THREE.MathUtils.lerp(t.rotation.x, -py * 0.45 + p * 0.9 + hover.current * 0.7, 0.06);
    t.rotation.y = THREE.MathUtils.lerp(t.rotation.y, px * 0.55 - hover.current * 0.5, 0.06);
    t.position.y = -p * 1.6;
    t.scale.setScalar(1 - p * 0.35);
  });
  const born = 0;
  return (
    <group ref={g}>
      <Tile R={1.7} color="#F0AE45" depth={0.22} layer={0} hover={hover} born={born} />
      <Tile R={1.05} color="#1F3A93" depth={0.2} rot={Math.PI / 8} layer={1} hover={hover} born={born} />
      <Tile R={0.42} color="#FAFAF7" depth={0.16} layer={2} hover={hover} born={born} />
    </group>
  );
}

export default function HeroScene() {
  // Stop drawing while the star is off screen
  const [live, setLive] = useState(true);
  useEffect(() => {
    const el = document.querySelector('[data-hero-stage]');
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Canvas frameloop={live ? 'always' : 'never'} dpr={[1, 2]} camera={{ position: [0, 0, 6.2], fov: 38 }} gl={{ antialias: true, alpha: true }}>
      <hemisphereLight args={['#fff7e6', '#1F3A93', 0.9]} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <directionalLight position={[-4, -2, 2]} intensity={0.6} color="#9fb4ff" />
      <Scene />
    </Canvas>
  );
}
