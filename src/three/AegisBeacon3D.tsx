import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { getMicroMaterialPack } from './ProceduralMaterials';

interface AegisBeacon3DProps {
  active?: boolean;
  scanned: boolean;
}

const BRACKET_CORNERS: [number, number][] = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];

const BeaconMonument: React.FC<{ scanned: boolean }> = ({ scanned }) => {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const coreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const beamInnerRef = useRef<THREE.Mesh>(null);
  const beamOuterRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const bracketsRef = useRef<(THREE.Group | null)[]>([]);
  const f3bRef = useRef<THREE.Group>(null);
  const scanRef = useRef(0);
  const { size } = useThree();
  const mats = useMemo(() => getMicroMaterialPack(), []);

  // Crisp edge geometries so every bevel and glass facet catches the eye clearly
  const glassEdgesGeo = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.64, 1.64, 1.64)),
    []
  );
  const tier1EdgesGeo = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(3.16, 0.34, 3.16)),
    []
  );
  const tier2EdgesGeo = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.36, 0.28, 2.36)),
    []
  );
  const f3bCageGeo = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.26, 2.26, 2.26)),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    scanRef.current = THREE.MathUtils.damp(
      scanRef.current,
      scanned ? 1.0 : 0.0,
      5.5,
      delta
    );
    const s = scanRef.current;

    // 4 thin titanium corner brackets gently expand outward by EXACTLY 0.15 units on SCAN
    bracketsRef.current.forEach((grp, idx) => {
      if (!grp) return;
      const [sx, sz] = BRACKET_CORNERS[idx];
      const d = 0.85 + s * 0.15;
      grp.position.set(sx * d, 0.02, sz * d);
    });

    // Inner Obsidian-framed Crimson Core rotation (cleanly ~45% of glass cube)
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * (0.85 + s * 3.2);
      coreRef.current.rotation.x = Math.sin(t * 1.3) * 0.18;
      coreRef.current.position.y = 0.04 + Math.sin(t * 2.2) * 0.05;
    }
    if (coreMatRef.current) {
      coreMatRef.current.emissiveIntensity =
        (scanned ? 2.9 : 1.9) + Math.sin(t * 4.5) * 0.35;
    }

    // Authentic dual-layer rotating Minecraft vertical Beacon Beam
    if (beamInnerRef.current) {
      beamInnerRef.current.rotation.y += delta * (0.9 + s * 2.6);
      const scaleXZ = 1.0 + s * 0.42 + Math.sin(t * 6.0) * 0.04;
      beamInnerRef.current.scale.set(scaleXZ, 1, scaleXZ);
      (beamInnerRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.78 + s * 0.2;
    }
    if (beamOuterRef.current) {
      beamOuterRef.current.rotation.y -= delta * (0.65 + s * 1.9);
      const scaleXZ = 1.0 + s * 0.58 + Math.sin(t * 4.0) * 0.06;
      beamOuterRef.current.scale.set(scaleXZ, 1, scaleXZ);
      (beamOuterRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.26 + s * 0.22;
    }
    if (haloRef.current) {
      haloRef.current.scale.setScalar(1.0 + s * 0.32 + Math.sin(t * 5.0) * 0.06);
      (haloRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.55 + s * 0.35;
    }

    // Crisp white + crimson Minecraft F3+B hitbox wireframe projection on SCAN
    if (f3bRef.current) {
      f3bRef.current.visible = s > 0.03;
      const targetS = 0.96 + s * 0.04;
      f3bRef.current.scale.setScalar(targetS);
    }

    // Subtle heroic showcase framing + smooth pointer parallax
    if (rootRef.current) {
      const baseScale = size.width < 640 ? 0.78 : 0.92;
      rootRef.current.scale.setScalar(baseScale);
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        -0.58 + state.pointer.x * 0.3 + Math.sin(t * 0.35) * 0.06,
        3.5,
        delta
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        0.16 - state.pointer.y * 0.1,
        3.5,
        delta
      );
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.16, 0]}>
      {/* ============ 1. STEPPED 2-TIER NETHERITE/OBSIDIAN PYRAMID BASE ============ */}
      {/* Tier 1 (Wide Bottom Pedestal) */}
      <group position={[0, -1.28, 0]}>
        <RoundedBox args={[3.16, 0.34, 3.16]} radius={0.045} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial
            color="#3A3F4D"
            metalness={0.86}
            roughness={0.28}
            bumpMap={mats.titaniumBump}
            bumpScale={0.008}
          />
        </RoundedBox>
        <lineSegments geometry={tier1EdgesGeo}>
          <lineBasicMaterial color="#CBD5E1" transparent opacity={0.55} />
        </lineSegments>
        {/* Glowing crimson under-seam ring separating pedestal from studio floor */}
        <mesh position={[0, -0.175, 0]}>
          <boxGeometry args={[2.92, 0.03, 2.92]} />
          <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={1.6} />
        </mesh>
        {/* 4 corner brushed-silver anchor bolts */}
        {BRACKET_CORNERS.map(([sx, sz], i) => (
          <mesh key={i} position={[sx * 1.32, 0.18, sz * 1.32]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.05, 6]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.96} roughness={0.16} />
          </mesh>
        ))}
      </group>

      {/* Tier 2 (Stepped Upper Obsidian/Titanium Plinth) */}
      <group position={[0, -0.96, 0]}>
        <RoundedBox args={[2.36, 0.28, 2.36]} radius={0.04} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial
            color="#262A34"
            metalness={0.82}
            roughness={0.26}
            bumpMap={mats.obsidianBump}
            bumpScale={0.006}
          />
        </RoundedBox>
        <lineSegments geometry={tier2EdgesGeo}>
          <lineBasicMaterial color="#E2E8F0" transparent opacity={0.68} />
        </lineSegments>
        {/* Brushed silver collar frame right under glass cube */}
        <mesh position={[0, 0.155, 0]} castShadow>
          <boxGeometry args={[1.82, 0.05, 1.82]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.94} roughness={0.2} />
        </mesh>
        {/* Thin recessed obsidian-crimson emitter channel */}
        <mesh position={[0, 0.185, 0]}>
          <boxGeometry args={[1.42, 0.025, 1.42]} />
          <meshStandardMaterial color="#7F1212" emissive="#B91C1C" emissiveIntensity={scanned ? 1.5 : 0.85} roughness={0.25} metalness={0.4} />
        </mesh>
      </group>

      {/* ============ 2. CRYSTAL-CLEAR OUTER GLASS CUBE ============ */}
      <group position={[0, 0.02, 0]}>
        <mesh>
          <boxGeometry args={[1.62, 1.62, 1.62]} />
          <meshPhysicalMaterial
            color="#E2E8F0"
            transparent
            opacity={0.2}
            roughness={0.05}
            metalness={0.12}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
            reflectivity={0.95}
            depthWrite={false}
          />
        </mesh>
        {/* Crisp white/silver bevel wireframe outline */}
        <lineSegments geometry={glassEdgesGeo}>
          <lineBasicMaterial color="#F8FAFC" transparent opacity={0.82} />
        </lineSegments>
      </group>

      {/* 4 sleek thin brushed-titanium corner brackets (glide outward 0.15u on SCAN) */}
      {BRACKET_CORNERS.map(([sx, sz], i) => (
        <group
          key={i}
          ref={(el) => {
            bracketsRef.current[i] = el;
          }}
          position={[sx * 0.85, 0.02, sz * 0.85]}
        >
          {/* Vertical slim rail */}
          <mesh castShadow>
            <boxGeometry args={[0.075, 1.74, 0.075]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.95} roughness={0.18} />
          </mesh>
          {/* Top & bottom L-flange caps */}
          <mesh position={[-sx * 0.1, 0.84, 0]}>
            <boxGeometry args={[0.24, 0.07, 0.09]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.92} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.84, -sz * 0.1]}>
            <boxGeometry args={[0.09, 0.07, 0.24]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.92} roughness={0.22} />
          </mesh>
          <mesh position={[-sx * 0.1, -0.84, 0]}>
            <boxGeometry args={[0.24, 0.07, 0.09]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.92} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.84, -sz * 0.1]}>
            <boxGeometry args={[0.09, 0.07, 0.24]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.92} roughness={0.22} />
          </mesh>
          {/* Tiny crimson rivet tip */}
          <mesh position={[sx * 0.04, 0, sz * 0.04]}>
            <boxGeometry args={[0.03, 0.36, 0.03]} />
            <meshStandardMaterial
              color="#DC2626"
              emissive="#DC2626"
              emissiveIntensity={scanned ? 2.6 : 1.2}
            />
          </mesh>
        </group>
      ))}

      {/* ============ 3. INNER OBSIDIAN-FRAMED CRIMSON CORE (~45% of glass cube) ============ */}
      <group ref={coreRef} position={[0, 0.04, 0]}>
        {/* Outer Obsidian cube frame */}
        <mesh>
          <boxGeometry args={[0.72, 0.72, 0.72]} />
          <meshStandardMaterial
            color="#3F4452"
            metalness={0.9}
            roughness={0.22}
            wireframe
          />
        </mesh>
        {/* Solid chamfered Crimson core crystal */}
        <mesh castShadow>
          <octahedronGeometry args={[0.36, 0]} />
          <meshStandardMaterial
            ref={coreMatRef}
            color="#EF4444"
            emissive="#DC2626"
            emissiveIntensity={2.0}
            roughness={0.14}
            metalness={0.25}
          />
        </mesh>
        {/* Inner glowing white star */}
        <mesh scale={0.44}>
          <octahedronGeometry args={[0.36, 0]} />
          <meshBasicMaterial color="#FFF5E6" toneMapped={false} />
        </mesh>
      </group>

      {/* ============ 4. ICONIC VERTICAL MINECRAFT BEACON BEAM ============ */}
      <group position={[0, 3.25, 0]}>
        {/* Inner brilliant white-cream beam shaft */}
        <mesh ref={beamInnerRef}>
          <boxGeometry args={[0.16, 6.4, 0.16]} />
          <meshBasicMaterial
            color="#FFF5E6"
            transparent
            opacity={0.8}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        {/* Outer translucent crimson beam sheath */}
        <mesh ref={beamOuterRef}>
          <boxGeometry args={[0.36, 6.4, 0.36]} />
          <meshBasicMaterial
            color="#DC2626"
            transparent
            opacity={0.28}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Bright circular halo where beam exits top glass pane */}
      <mesh ref={haloRef} position={[0, 0.84, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.16, 0.42, 32]} />
        <meshBasicMaterial
          color="#EF4444"
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* ============ 5. CRISP MINECRAFT F3+B HITBOX WIREFRAME ON SCAN ============ */}
      <group ref={f3bRef} position={[0, 0.02, 0]} visible={false}>
        <lineSegments geometry={f3bCageGeo}>
          <lineBasicMaterial color="#F8FAFC" transparent opacity={0.95} />
        </lineSegments>
        {/* Hollow crimson F3+B eye-level perimeter outline (never blocks inner core) */}
        {[
          [0, 0.38, 1.14, 2.31, 0.036, 0.036],
          [0, 0.38, -1.14, 2.31, 0.036, 0.036],
          [1.14, 0.38, 0, 0.036, 0.036, 2.31],
          [-1.14, 0.38, 0, 0.036, 0.036, 2.31],
        ].map(([px, py, pz, w, h, d], idx) => (
          <mesh key={idx} position={[px, py, pz]}>
            <boxGeometry args={[w, h, d]} />
            <meshBasicMaterial color="#EF4444" toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const AegisBeacon3D: React.FC<AegisBeacon3DProps> = ({
  active = true,
  scanned,
}) => {
  return (
    <Canvas
      shadows="percentage"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: [0, 1.15, 7.45], fov: 36 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
        powerPreference: 'high-performance',
      }}
      className="w-full h-full"
    >
      {/* Dedicated high-contrast studio rim & edge lighting so dark metals pop unmistakably */}
      <hemisphereLight args={['#F8FAFC', '#1E222B', 0.9]} />
      <ambientLight intensity={0.38} color="#F4F2ED" />
      <directionalLight
        position={[5.2, 7.6, 5.4]}
        intensity={3.1}
        color="#FFFBF5"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-6.0, 3.2, 3.8]} intensity={1.95} color="#CBD5E1" />
      <directionalLight position={[-4.0, 2.8, -5.2]} intensity={2.4} color="#F8FAFC" />
      <directionalLight position={[4.6, 1.2, -5.0]} intensity={2.2} color="#EF4444" />
      <pointLight position={[0, 1.1, 2.4]} intensity={1.25} color="#EF4444" distance={7} />

      <Environment resolution={256} frames={1} environmentIntensity={1.35}>
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#FFFFFF"
          position={[0, 7, 2.5]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[14, 3.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#CBD5E1"
          position={[-6.5, 2.4, 3.2]}
          rotation={[0, Math.PI / 2.6, -0.3]}
          scale={[9, 1.8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.9}
          color="#F4F2ED"
          position={[6.5, 2.6, 2.2]}
          rotation={[0, -Math.PI / 2.6, 0.3]}
          scale={[8, 2.0, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#DC2626"
          position={[4.8, 0.8, -5.5]}
          rotation={[0, -Math.PI / 1.35, 0]}
          scale={[10, 2.2, 1]}
        />
      </Environment>

      <BeaconMonument scanned={scanned} />

      <ContactShadows
        frames={1}
        position={[0, -1.72, 0]}
        opacity={0.62}
        scale={9}
        blur={2.8}
        far={4.8}
        color="#020204"
      />
    </Canvas>
  );
};
