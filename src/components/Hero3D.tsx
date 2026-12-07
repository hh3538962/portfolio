import { lazy, Suspense, useEffect, useState } from 'react';

// Light gate: the 3D code downloads after first paint on every screen size.
// The SVG star poster stays for reduced motion, Save-Data, no WebGL or low-memory devices.
const HeroScene = lazy(() => import('./HeroScene'));

function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function Hero3D() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = (navigator as any).connection?.saveData;
    const mem = (navigator as any).deviceMemory; // undefined on Safari/Firefox: treat as enough
    setOn(!reduce && !saveData && !(mem < 4) && webglOk());
  }, []);
  useEffect(() => {
    document.documentElement.toggleAttribute('data-hero3d', on);
    return () => document.documentElement.removeAttribute('data-hero3d');
  }, [on]);
  if (!on) return null;
  return (
    <div className="hero3d-fade absolute inset-0" aria-hidden="true">
      <Suspense fallback={null}><HeroScene /></Suspense>
    </div>
  );
}
