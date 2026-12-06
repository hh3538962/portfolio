import { lazy, Suspense, useEffect, useState } from 'react';

// Light gate: the 3D code only downloads on desktop, with motion allowed.
// Phones and reduced-motion users keep the SVG star poster.
const HeroScene = lazy(() => import('./HeroScene'));

export default function Hero3D() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const small = window.matchMedia('(max-width: 768px)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = (navigator as any).connection?.saveData;
    setOn(!small && !reduce && !saveData);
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
