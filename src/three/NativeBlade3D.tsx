import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { StudioRig } from './StudioRig';
import { getMicroMaterialPack } from './ProceduralMaterials';

interface NativeBlade3DProps {
  active?: boolean;
  explode: number; // 0..1
  focusStep: number; // 0..4
}

const BladeFan: React.FC<{ position: [number, number, number] }> = ({
  position,
}) => {
  const rotorRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (rotorRef.current) rotorRef.current.rotation.z -= delta * 8.2;
  });

  return (
    <group position={position}>
      {/* Outer recessed metallic shroud ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.66, 0.045, 14, 40]} />
        <meshStandardMaterial color="#272A34" metalness={0.9} roughness={0.22} />
      </mesh>
      <group ref={rotorRef}>
        {/* Hub */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.08, 20]} />
          <meshStandardMaterial color="#374151" metalness={0.92} roughness={0.2} />
        </mesh>
        {/* Crimson hub cap */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.042]}>
          <cylinderGeometry args={[0.095, 0.095, 0.02, 16]} />
          <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={1.6} />
        </mesh>
        {Array.from({ length: 9 }).map((_, b) => {
          const ang = (b / 9) * Math.PI * 2;
          return (
            <group key={b} rotation={[0, 0, ang]}>
              <mesh position={[0.39, 0, 0]} rotation={[0.45, 0, 0.2]} castShadow>
                <boxGeometry args={[0.44, 0.115, 0.022]} />
                <meshStandardMaterial color="#64748B" metalness={0.9} roughness={0.2} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};

const AcceleratorScene: React.FC<{ explode: number; focusStep: number }> = ({
  explode,
  focusStep,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const l1Ref = useRef<THREE.Group>(null);
  const l2Ref = useRef<THREE.Group>(null);
  const l3Ref = useRef<THREE.Group>(null);
  const l4Ref = useRef<THREE.Group>(null);
  const l5Ref = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const explodeDampRef = useRef(explode);
  const { camera, size } = useThree();
  const mats = useMemo(() => getMicroMaterialPack(), []);
  const lookVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    explodeDampRef.current = THREE.MathUtils.damp(
      explodeDampRef.current,
      explode,
      5.2,
      delta
    );
    const e = explodeDampRef.current;

    if (l1Ref.current) {
      l1Ref.current.position.z = 0.34 + e * 1.65;
      l1Ref.current.position.y = THREE.MathUtils.damp(
        l1Ref.current.position.y,
        focusStep === 1 ? 2.55 : 0,
        4.5,
        delta
      );
    }
    if (l2Ref.current) {
      l2Ref.current.position.z = 0.16 + e * 0.85;
      l2Ref.current.position.y = THREE.MathUtils.damp(
        l2Ref.current.position.y,
        focusStep === 1 ? -2.35 : 0,
        4.5,
        delta
      );
    }
    if (l3Ref.current) l3Ref.current.position.z = 0;
    if (l4Ref.current) l4Ref.current.position.z = -0.14 - e * 0.85;
    if (l5Ref.current) l5Ref.current.position.z = -0.32 - e * 1.68;

    // Animated glowing data packet traveling across Layer 4 Optical plane
    if (pulseRef.current) {
      pulseRef.current.position.x = -2.0 + ((t * 1.8) % 4.0);
    }

    // Smooth camera viewpoints matching 5 architectural steps
    const camPresets: [number, number, number][] = [
      [3.8, 1.55, 6.2], // Full 5-layer isometric reveal
      [1.3, 0.55, 4.15], // Zoom into mirror RUST #![no_std] silicon die
      [-2.8, 0.9, 5.2], // Highlight smoked-glass 3-OS optical auto-loader
      [2.6, -0.6, 5.4], // Highlight brushed backplate Layer 7 OBF
      [0.4, 1.15, 5.75], // Balanced overview coexistence
    ];
    const preset = camPresets[focusStep] ?? camPresets[0];
    const isNarrow = size.width < 640;
    const distMult = isNarrow ? 1.38 : 1.0;

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      preset[0] * (isNarrow ? 0.58 : 1) + state.pointer.x * 0.28,
      3.4,
      delta
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      preset[1] * (isNarrow ? 1.08 : 1) + state.pointer.y * 0.14,
      3.4,
      delta
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      preset[2] * distMult,
      3.4,
      delta
    );
    lookVec.lerp(new THREE.Vector3(0, 0, 0), Math.min(1, delta * 4));
    camera.lookAt(lookVec);

    if (rootRef.current) {
      const s = isNarrow ? 0.62 : 0.96;
      rootRef.current.scale.setScalar(s);
      rootRef.current.position.y = Math.sin(t * 0.85) * 0.04;
    }
  });

  return (
    <group ref={rootRef}>
      {/* Corner alignment titanium rods visible while exploded */}
      {[
        [-2.05, 0.88],
        [2.05, 0.88],
        [-2.05, -0.88],
        [2.05, -0.88],
      ].map(([rx, ry], i) => (
        <mesh key={i} position={[rx, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 3.8, 10]} />
          <meshStandardMaterial
            color="#94A3B8"
            metalness={0.92}
            roughness={0.2}
            transparent
            opacity={explode > 0.1 ? 0.55 : 0.0}
          />
        </mesh>
      ))}

      {/* ===== LAYER 1: MACHINED OBSIDIAN TOP SHROUD ===== */}
      <group ref={l1Ref}>
        <RoundedBox args={[4.45, 2.08, 0.18]} radius={0.07} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial
            color="#14151B"
            metalness={0.58}
            roughness={0.4}
            bumpMap={mats.obsidianBump}
            bumpScale={0.008}
            roughnessMap={mats.obsidianRoughness}
          />
        </RoundedBox>
        {/* Chamfered silver perimeter bezel */}
        <mesh position={[0, 0, 0.095]}>
          <planeGeometry args={[4.28, 1.92]} />
          <meshStandardMaterial map={mats.shroudEmblemMap} transparent roughness={0.35} />
        </mesh>
        {/* Precision angled airflow louvers right side */}
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh
            key={i}
            position={[1.38, -0.62 + i * 0.21, 0.098]}
            rotation={[0.25, 0, 0]}
            castShadow
          >
            <boxGeometry args={[1.1, 0.06, 0.035]} />
            <meshStandardMaterial color="#2A2D35" metalness={0.86} roughness={0.28} />
          </mesh>
        ))}
        {/* Crimson side accent LED bar */}
        <mesh position={[-2.23, 0, 0]}>
          <boxGeometry args={[0.03, 1.2, 0.06]} />
          <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={1.8} />
        </mesh>
      </group>

      {/* ===== LAYER 2: CUT-COPPER VAPOR HEATSINK + DUAL SPINNING TURBINES ===== */}
      <group ref={l2Ref}>
        <RoundedBox args={[4.3, 1.94, 0.14]} radius={0.04} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial
            color="#C86D2D"
            metalness={0.88}
            roughness={0.26}
            bumpMap={mats.copperBump}
            bumpScale={0.014}
          />
        </RoundedBox>
        {/* Extruded copper cooling fin stack across center */}
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} position={[0, -0.74 + i * 0.185, 0.1]} castShadow>
            <boxGeometry args={[4.12, 0.045, 0.08]} />
            <meshStandardMaterial color="#D97E3C" metalness={0.9} roughness={0.24} />
          </mesh>
        ))}
        {/* Dual spinning multi-blade dark-chrome fans */}
        <BladeFan position={[-1.08, 0, 0.14]} />
        <BladeFan position={[1.08, 0, 0.14]} />
      </group>

      {/* ===== LAYER 3: GOLD-ON-BLACK PCB + MIRROR `RUST #![no_std]` SILICON DIE ===== */}
      <group ref={l3Ref}>
        <RoundedBox args={[4.36, 1.98, 0.08]} radius={0.03} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial
            map={mats.pcbMap}
            bumpMap={mats.pcbBump}
            bumpScale={0.018}
            metalness={0.45}
            roughness={0.36}
          />
        </RoundedBox>
        {/* Raised mirror-chrome processor die */}
        <group position={[0, 0, 0.072]}>
          <mesh>
            <boxGeometry args={[1.28, 1.28, 0.045]} />
            <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={1.25} />
          </mesh>
          <mesh position={[0, 0, 0.034]} castShadow>
            <boxGeometry args={[1.14, 1.14, 0.036]} />
            <meshStandardMaterial map={mats.dieLabelMap} metalness={0.92} roughness={0.14} />
          </mesh>
        </group>
        {/* 3D SMD capacitors */}
        {[-1.5, -1.2, 1.2, 1.5].map((cx, i) => (
          <group key={i}>
            <mesh position={[cx, 0.56, 0.068]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 0.1, 14]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.2} />
            </mesh>
            <mesh position={[cx, -0.56, 0.056]} castShadow>
              <boxGeometry args={[0.14, 0.18, 0.07]} />
              <meshStandardMaterial color="#D9AE56" metalness={0.88} roughness={0.26} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ===== LAYER 4: SMOKED-GLASS `PacketEvents` OPTICAL LAYER ===== */}
      <group ref={l4Ref}>
        <RoundedBox args={[4.3, 1.94, 0.05]} radius={0.03} smoothness={2}>
          <meshPhysicalMaterial
            map={mats.opticalBusMap}
            transparent
            opacity={0.72}
            roughness={0.08}
            metalness={0.2}
            clearcoat={1.0}
          />
        </RoundedBox>
        {/* Animated glowing data packet traveling across optical bus */}
        <mesh ref={pulseRef} position={[0, 0, 0.04]}>
          <boxGeometry args={[0.38, 0.055, 0.025]} />
          <meshBasicMaterial color="#EF4444" toneMapped={false} />
        </mesh>
      </group>

      {/* ===== LAYER 5: BRUSHED NETHERITE BACKPLATE + GOLD PCIe EDGE FINGERS ===== */}
      <group ref={l5Ref}>
        <RoundedBox args={[4.45, 2.08, 0.14]} radius={0.06} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial
            map={mats.backplateMap}
            metalness={0.84}
            roughness={0.28}
            bumpMap={mats.titaniumBump}
            bumpScale={0.008}
          />
        </RoundedBox>
        {/* Gold PCIe edge connector fingers along bottom */}
        <group position={[-0.35, -1.09, 0]}>
          {Array.from({ length: 18 }).map((_, i) => (
            <mesh key={i} position={[-1.25 + i * 0.145, 0, 0]}>
              <boxGeometry args={[0.085, 0.14, 0.05]} />
              <meshStandardMaterial color="#E5BE6C" metalness={0.95} roughness={0.22} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};

export const NativeBlade3D: React.FC<NativeBlade3DProps> = ({
  active = true,
  explode,
  focusStep,
}) => {
  return (
    <Canvas
      shadows="percentage"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: [3.8, 1.55, 6.2], fov: 35 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
        powerPreference: 'high-performance',
      }}
      className="w-full h-full"
    >
      <StudioRig accent="copper" />
      <AcceleratorScene explode={explode} focusStep={focusStep} />
      <ContactShadows
        frames={1}
        position={[0, -1.55, 0]}
        opacity={0.62}
        scale={12}
        blur={2.8}
        far={5}
        color="#020204"
      />
    </Canvas>
  );
};
