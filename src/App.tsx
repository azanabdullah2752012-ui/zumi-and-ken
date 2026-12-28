import { lazy, Suspense } from 'react';

// Primary game — new connected Living World launches directly at "/"
const LivingWorldApp = lazy(() =>
  import('./render/LivingWorldApp').then((m) => ({ default: m.LivingWorldApp }))
);
// Optional locked-character inspection studio (read-only access to Zumi & Ken)
const CharacterStudio3D = lazy(() =>
  import('./studio3d/CharacterStudio3D').then((m) => ({ default: m.CharacterStudio3D }))
);

export default function App() {
  const isStudio3D =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('studio3d') === '1';

  if (isStudio3D) {
    return (
      <Suspense fallback={null}>
        <CharacterStudio3D onClose={() => { window.location.href = '/'; }} />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={null}>
      <LivingWorldApp />
    </Suspense>
  );
}
