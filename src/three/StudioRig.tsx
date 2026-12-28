import React from 'react';
import { Environment, Lightformer } from '@react-three/drei';

interface StudioRigProps {
  tint?: 'crimson' | 'slate' | 'cobalt' | 'emerald' | 'sandstone';
}

/**
 * High-contrast studio lighting rig with real 2048x2048 diagonal window-blind (gobo)
 * shadow-casting slats, procedural Lightformer softboxes (warm white, cool steel, crimson rim),
 * and ACES-balanced hemisphere fill so obsidian/netherite/copper facets glint cleanly.
 */
export const StudioRig: React.FC<StudioRigProps> = ({ tint = 'crimson' }) => {
  const accentRim =
    tint === 'cobalt'
      ? '#93C5FD'
      : tint === 'emerald'
        ? '#34D399'
        : tint === 'sandstone'
          ? '#FDBA74'
          : tint === 'crimson'
            ? '#F87171'
            : '#E2E8F0';
  const bounceColor =
    tint === 'cobalt'
      ? '#1E3A8A'
      : tint === 'emerald'
        ? '#064E3B'
        : tint === 'sandstone'
          ? '#7C2D12'
          : tint === 'crimson'
            ? '#7F1D1D'
            : '#334155';

  return (
    <>
      <hemisphereLight args={['#FFF5E6', bounceColor, 0.72]} />
      <ambientLight intensity={0.32} color="#FFF5E6" />

      {/* Main high-res key light shining through physical diagonal gobo blind slats */}
      <directionalLight
        position={[4.8, 6.2, 6.2]}
        intensity={3.0}
        color="#FFF5E6"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-radius={3}
      />

      {/* Real off-camera shadow-casting Venetian window slats for crisp diagonal gobo bands */}
      <group position={[2.2, 2.8, 2.9]} rotation={[-0.55, 0.52, -0.52]}>
        {[-1.9, -0.7, 0.5, 1.7].map((sy, i) => (
          <mesh key={i} position={[0, sy, 0]} castShadow>
            <boxGeometry args={[6.8, 0.36, 0.04]} />
            <meshBasicMaterial transparent opacity={0} colorWrite={false} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* Cool steel left fill light to pull chiseled obsidian/blackstone bevels out of shadow */}
      <directionalLight position={[-5.5, 2.8, 3.8]} intensity={1.35} color="#93C5FD" />

      {/* Crisp back-edge crimson/accent rim light separating silhouette from backdrop */}
      <directionalLight position={[-3.2, 3.6, -5.2]} intensity={2.2} color={accentRim} />
      <directionalLight position={[4.5, -1.8, -4.5]} intensity={1.45} color="#DC2626" />

      {/* Subtle warm under-fill for machined toggle undersides & screw wells */}
      <pointLight position={[0.4, -2.6, 3.6]} intensity={1.15} color="#FFF5E6" distance={10} />

      <Environment resolution={256} frames={1} environmentIntensity={1.15}>
        {/* Overhead crisp warm-white studio softbox strip */}
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#FFF5E6"
          position={[0, 6, 3.5]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[14, 3.2, 1]}
        />
        {/* Cool steel front-left angled reflection strip for glass & brushed chrome */}
        <Lightformer
          form="rect"
          intensity={2.9}
          color="#93C5FD"
          position={[-6, 2.4, 3.5]}
          rotation={[0, Math.PI / 2.8, -0.4]}
          scale={[9, 1.3, 1]}
        />
        {/* Warm key strip right */}
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#FFF5E6"
          position={[6.2, 2.8, 2.6]}
          rotation={[0, -Math.PI / 2.6, 0.35]}
          scale={[8, 1.6, 1]}
        />
        {/* Diagonal secondary softbox bar across glass OLED panes */}
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#F5F0E6"
          position={[-1.8, 2.6, 6]}
          rotation={[0, 0.1, -0.58]}
          scale={[7, 0.65, 1]}
        />
        {/* Crimson studio rim strip */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#DC2626"
          position={[5, 0.8, -5.5]}
          rotation={[0, -Math.PI / 1.3, 0]}
          scale={[9, 2.4, 1]}
        />
        {/* Subtle bottom studio bounce */}
        <Lightformer
          form="ring"
          intensity={0.95}
          color={bounceColor}
          position={[0, -5, 1]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={12}
        />
      </Environment>
    </>
  );
};
