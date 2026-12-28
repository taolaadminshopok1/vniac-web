import React from 'react';
import { Environment, Lightformer } from '@react-three/drei';

interface StudioRigProps {
  accent?: 'crimson' | 'steel' | 'copper';
}

/**
 * Blender-grade procedural studio lighting rig with Lightformer softbox strips,
 * cool steel side bounce (#94A3B8) and crisp Crimson edge rim light. Zero external HDR files.
 */
export const StudioRig: React.FC<StudioRigProps> = ({ accent = 'crimson' }) => {
  const rim =
    accent === 'copper' ? '#FDBA74' : accent === 'steel' ? '#CBD5E1' : '#EF4444';

  return (
    <>
      <hemisphereLight args={['#F4F2ED', '#18181B', 0.65]} />
      <ambientLight intensity={0.28} color="#F4F2ED" />

      {/* Crisp overhead-right key light */}
      <directionalLight
        position={[5.4, 7.2, 5.8]}
        intensity={2.8}
        color="#FFF9F2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={3}
      />

      {/* Cool steel left fill bounce */}
      <directionalLight position={[-6.0, 3.0, 3.5]} intensity={1.35} color="#94A3B8" />

      {/* Sculpting crimson/accent rim light */}
      <directionalLight position={[-3.5, 3.5, -5.5]} intensity={2.1} color={rim} />
      <directionalLight position={[4.5, -1.6, -4.5]} intensity={1.2} color="#DC2626" />

      <Environment resolution={256} frames={1} environmentIntensity={1.1}>
        {/* Main overhead softbox strip */}
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#FFFBF5"
          position={[0, 6.5, 2.5]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[14, 3.0, 1]}
        />
        {/* Cool steel left reflection strip */}
        <Lightformer
          form="rect"
          intensity={2.5}
          color="#94A3B8"
          position={[-6.5, 2.2, 3.2]}
          rotation={[0, Math.PI / 2.6, -0.35]}
          scale={[9, 1.5, 1]}
        />
        {/* Warm right reflection bar */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#F4F2ED"
          position={[6.5, 2.6, 2.4]}
          rotation={[0, -Math.PI / 2.6, 0.35]}
          scale={[8, 1.8, 1]}
        />
        {/* Subtle Crimson rim edge strip */}
        <Lightformer
          form="rect"
          intensity={2.3}
          color="#DC2626"
          position={[4.8, 0.6, -5.8]}
          rotation={[0, -Math.PI / 1.35, 0]}
          scale={[10, 2.0, 1]}
        />
        {/* Floor studio bounce */}
        <Lightformer
          form="ring"
          intensity={0.85}
          color="#1E1E24"
          position={[0, -5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={12}
        />
      </Environment>
    </>
  );
};
