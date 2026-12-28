import React from 'react';
import { Environment, Lightformer } from '@react-three/drei';

interface StudioRigProps {
  tint?: 'crimson' | 'slate' | 'cobalt';
}

/**
 * Procedural studio lighting rig with zero external HDR files.
 * Uses Drei Lightformers + angled key lights for realistic brushed metal & obsidian highlights.
 */
export const StudioRig: React.FC<StudioRigProps> = ({ tint = 'crimson' }) => {
  const rimColor =
    tint === 'cobalt' ? '#60A5FA' : tint === 'crimson' ? '#F87171' : '#CBD5E1';
  const fillColor =
    tint === 'cobalt' ? '#1E3A8A' : tint === 'crimson' ? '#7F1D1D' : '#334155';

  return (
    <>
      <ambientLight intensity={0.28} color="#F5F0E6" />
      <directionalLight
        position={[5.5, 6.8, 5.5]}
        intensity={2.4}
        color="#FFF9F0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-5.5, 3.2, -3.5]} intensity={1.35} color={rimColor} />
      <pointLight position={[0, -3.2, 3.2]} intensity={0.95} color={fillColor} />

      <Environment resolution={256} frames={1} environmentIntensity={0.85}>
        {/* Overhead softbox */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#FFF8F0"
          position={[0, 6, 3]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[14, 4, 1]}
        />
        {/* Diagonal window-blind gobo strip left */}
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#F5F0E6"
          position={[-7, 2.5, 2]}
          rotation={[0, Math.PI / 2.5, -0.45]}
          scale={[8, 0.9, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#F5F0E6"
          position={[-7, 0.2, 2.5]}
          rotation={[0, Math.PI / 2.5, -0.45]}
          scale={[8, 0.9, 1]}
        />
        {/* Colored rim strip */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color={rimColor}
          position={[6, 1.5, -5]}
          rotation={[0, -Math.PI / 1.4, 0]}
          scale={[9, 3, 1]}
        />
        {/* Warm bounce floor */}
        <Lightformer
          form="ring"
          intensity={0.75}
          color={fillColor}
          position={[0, -5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={12}
        />
      </Environment>
    </>
  );
};
