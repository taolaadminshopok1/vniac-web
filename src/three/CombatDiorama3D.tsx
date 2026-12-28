import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { StudioRig } from './StudioRig';
import { getMicroMaterialPack } from './ProceduralMaterials';

interface CombatDiorama3DProps {
  active?: boolean;
  step: number; // 0..4
}

/** Clean stylized voxel Minecraft fighter sculpture */
const VoxelFighter: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color: string;
  accent: string;
  crouchOffset?: number;
}> = ({ position, rotationY = 0, color, accent, crouchOffset = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Legs */}
    <mesh position={[-0.12, 0.34, 0]} castShadow>
      <boxGeometry args={[0.2, 0.68, 0.22]} />
      <meshStandardMaterial color="#18181D" roughness={0.42} metalness={0.5} />
    </mesh>
    <mesh position={[0.12, 0.34, 0]} castShadow>
      <boxGeometry args={[0.2, 0.68, 0.22]} />
      <meshStandardMaterial color="#18181D" roughness={0.42} metalness={0.5} />
    </mesh>
    {/* Torso */}
    <mesh position={[0, 0.96 - crouchOffset * 0.14, 0]} castShadow>
      <boxGeometry args={[0.46, 0.62, 0.26]} />
      <meshStandardMaterial color={color} roughness={0.34} metalness={0.78} />
    </mesh>
    {/* Arms */}
    <mesh position={[-0.32, 0.94 - crouchOffset * 0.14, 0]} castShadow>
      <boxGeometry args={[0.18, 0.56, 0.2]} />
      <meshStandardMaterial color={color} roughness={0.38} metalness={0.72} />
    </mesh>
    <mesh position={[0.32, 0.94 - crouchOffset * 0.14, 0]} castShadow>
      <boxGeometry args={[0.18, 0.56, 0.2]} />
      <meshStandardMaterial color={color} roughness={0.38} metalness={0.72} />
    </mesh>
    {/* Head */}
    <mesh position={[0, 1.48 - crouchOffset * 0.2, 0]} castShadow>
      <boxGeometry args={[0.44, 0.44, 0.44]} />
      <meshStandardMaterial color={color} roughness={0.34} metalness={0.74} />
    </mesh>
    {/* Visor accent */}
    <mesh position={[0, 1.5 - crouchOffset * 0.2, 0.228]}>
      <boxGeometry args={[0.32, 0.08, 0.02]} />
      <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} />
    </mesh>
  </group>
);

const DioramaScene: React.FC<{ step: number }> = ({ step }) => {
  const rootRef = useRef<THREE.Group>(null);
  const crystalOuterRef = useRef<THREE.Mesh>(null);
  const crystalInnerRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const maceRef = useRef<THREE.Group>(null);
  const shockRef = useRef<THREE.Mesh>(null);
  const laserRef = useRef<THREE.Mesh>(null);
  const attackerRef = useRef<THREE.Group>(null);
  const totemRef = useRef<THREE.Group>(null);
  const barsRef = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useMemo(() => getMicroMaterialPack(), []);
  const { size } = useThree();

  const hitboxGeo = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(0.76, 1.84, 0.76)),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (rootRef.current) {
      const s = size.width < 640 ? 0.66 : size.width < 1024 ? 0.85 : 0.98;
      rootRef.current.scale.setScalar(s);
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        -0.58 + state.pointer.x * 0.26,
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

    // Scene 0: AimA-D laser snap flash
    if (step === 0 && laserRef.current) {
      laserRef.current.visible = Math.sin(t * 5.2) > -0.15;
    }

    // Scene 1: CrystalAuraA rotating crystal + expanding ping-comp rings
    if (step === 1) {
      if (crystalOuterRef.current) {
        crystalOuterRef.current.rotation.y = t * 1.4;
        crystalOuterRef.current.rotation.x = t * 0.9;
        crystalOuterRef.current.position.y = 1.55 + Math.sin(t * 2.8) * 0.14;
      }
      if (crystalInnerRef.current) {
        crystalInnerRef.current.rotation.y = -t * 2.4;
        crystalInnerRef.current.position.y = 1.55 + Math.sin(t * 2.8) * 0.14;
      }
      if (ring1Ref.current) {
        const u = (t * 0.8) % 1;
        ring1Ref.current.scale.setScalar(0.6 + u * 2.4);
        (ring1Ref.current.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.78;
      }
      if (ring2Ref.current) {
        const u = ((t * 0.8) + 0.5) % 1;
        ring2Ref.current.scale.setScalar(0.6 + u * 2.4);
        (ring2Ref.current.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.78;
      }
    }

    // Scene 2: MaceSwapA diving 1.21 Mace + shockwave pulse
    if (step === 2 && maceRef.current && shockRef.current) {
      const cycle = (t * 0.95) % 1;
      const y = 2.65 - cycle * cycle * 1.7;
      maceRef.current.position.y = y;
      maceRef.current.rotation.z = -0.3 + cycle * 0.55;
      const impact = cycle > 0.75 ? (cycle - 0.75) / 0.25 : 0;
      shockRef.current.scale.setScalar(0.4 + impact * 2.8);
      (shockRef.current.material as THREE.MeshBasicMaterial).opacity =
        impact > 0 ? (1 - impact) * 0.88 : 0;
    }

    // Scene 3: Reach/WallHit crouch oscillation
    if (step === 3 && attackerRef.current) {
      const crouch = Math.sin(t * 2.2) > 0.1 ? 0.18 : 0;
      attackerRef.current.position.y = THREE.MathUtils.damp(
        attackerRef.current.position.y,
        0.18 - crouch,
        10,
        delta
      );
    }

    // Scene 4: AutoClickerA/AutoTotemA rotating gold Totem + animated 3D bars
    if (step === 4) {
      if (totemRef.current) {
        totemRef.current.rotation.y = t * 1.1;
        totemRef.current.position.y = 1.38 + Math.sin(t * 2.6) * 0.1;
      }
      barsRef.current.forEach((b, i) => {
        if (!b) return;
        const isMacro = i >= 5;
        const h = isMacro
          ? 1.55 + Math.sin(t * 10 + i * 0.2) * 0.08
          : 0.45 + (Math.sin(t * 3.1 + i * 1.2) * 0.5 + 0.5) * 1.1;
        b.scale.y = h;
        b.position.y = 0.18 + h * 0.5;
      });
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.55, 0]}>
      {/* Heavy chamfered matte-Obsidian slab pedestal */}
      <RoundedBox args={[5.4, 0.36, 4.2]} radius={0.08} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial
          color="#131318"
          metalness={0.5}
          roughness={0.44}
          bumpMap={mats.obsidianBump}
          bumpScale={0.008}
        />
      </RoundedBox>
      {/* Brushed Netherite perimeter rails */}
      {[
        [0, 0, 2.12, 5.56, 0.16, 0.12],
        [0, 0, -2.12, 5.56, 0.16, 0.12],
        [2.72, 0, 0, 0.12, 0.16, 4.34],
        [-2.72, 0, 0, 0.12, 0.16, 4.34],
      ].map(([px, py, pz, w, h, d], idx) => (
        <mesh key={idx} position={[px, py, pz]} castShadow>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial
            color="#2D313B"
            metalness={0.9}
            roughness={0.24}
            bumpMap={mats.titaniumBump}
            bumpScale={0.006}
          />
        </mesh>
      ))}
      {/* Glowing Crimson Redstone under-glow rim */}
      <mesh position={[0, -0.17, 0]}>
        <boxGeometry args={[5.2, 0.04, 4.0]} />
        <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={1.6} />
      </mesh>
      {/* Engraved coordinate arena grid top plate */}
      <mesh position={[0, 0.184, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.12, 3.92]} />
        <meshStandardMaterial map={mats.dioramaGridMap} roughness={0.55} metalness={0.25} />
      </mesh>

      {/* ============ SCENE 0: AimA-D ============ */}
      {step === 0 && (
        <group position={[0, 0.18, 0]}>
          <VoxelFighter position={[-1.45, 0, 0]} rotationY={Math.PI / 2} color="#2F333F" accent="#F4F2ED" />
          <group position={[1.35, 0, 0]}>
            <VoxelFighter position={[0, 0, 0]} rotationY={-Math.PI / 2} color="#475569" accent="#DC2626" />
            {/* F3+B Minecraft wireframe hitbox */}
            <lineSegments geometry={hitboxGeo} position={[0, 0.92, 0]}>
              <lineBasicMaterial color="#F4F2ED" />
            </lineSegments>
            {/* Hollow F3+B eye-height crimson perimeter */}
            {[
              [0, 1.48, 0.39, 0.8, 0.028, 0.028],
              [0, 1.48, -0.39, 0.8, 0.028, 0.028],
              [0.39, 1.48, 0, 0.028, 0.028, 0.8],
              [-0.39, 1.48, 0, 0.028, 0.028, 0.8],
            ].map(([px, py, pz, w, h, d], idx) => (
              <mesh key={idx} position={[px, py, pz]}>
                <boxGeometry args={[w, h, d]} />
                <meshBasicMaterial color="#EF4444" toneMapped={false} />
              </mesh>
            ))}
          </group>
          {/* Translucent Crimson aim cone */}
          <mesh position={[-0.08, 1.38, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.75, 2.5, 20, 1, true]} />
            <meshBasicMaterial
              color="#DC2626"
              transparent
              opacity={0.18}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          {/* Snap-revert crimson laser raycast */}
          <mesh ref={laserRef} position={[-0.05, 1.48, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.024, 0.024, 2.65, 8]} />
            <meshBasicMaterial color="#EF4444" toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* ============ SCENE 1: CrystalAuraA ============ */}
      {step === 1 && (
        <group position={[0, 0.18, 0]}>
          {/* Dark Obsidian base block */}
          <RoundedBox args={[1.05, 0.72, 1.05]} radius={0.04} smoothness={2} position={[0, 0.36, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              color="#1A1626"
              metalness={0.45}
              roughness={0.42}
              bumpMap={mats.obsidianBump}
              bumpScale={0.01}
            />
          </RoundedBox>
          {/* Bedrock mounting pad */}
          <mesh position={[0, 0.76, 0]} castShadow>
            <boxGeometry args={[0.78, 0.12, 0.78]} />
            <meshStandardMaterial color="#3F4452" metalness={0.8} roughness={0.35} />
          </mesh>
          {/* Dual-rotating levitating 3D End Crystal */}
          <mesh ref={crystalOuterRef} position={[0, 1.55, 0]}>
            <boxGeometry args={[0.68, 0.68, 0.68]} />
            <meshPhysicalMaterial
              color="#F4F2ED"
              wireframe
              transparent
              opacity={0.85}
            />
          </mesh>
          <mesh ref={crystalInnerRef} position={[0, 1.55, 0]} castShadow>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial
              color="#EC4899"
              emissive="#DC2626"
              emissiveIntensity={2.4}
              roughness={0.12}
              metalness={0.25}
            />
          </mesh>
          {/* Expanding ping-compensated detection rings */}
          <mesh ref={ring1Ref} position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.72, 0.8, 48]} />
            <meshBasicMaterial color="#EC4899" transparent opacity={0.75} side={THREE.DoubleSide} />
          </mesh>
          <mesh ref={ring2Ref} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.72, 0.8, 48]} />
            <meshBasicMaterial color="#EF4444" transparent opacity={0.75} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}

      {/* ============ SCENE 2: MaceSwapA (1.21+) ============ */}
      {step === 2 && (
        <group position={[0, 0.18, 0]}>
          <VoxelFighter position={[0.4, 0, 0]} rotationY={-0.6} color="#334155" accent="#EF4444" />
          {/* Sculpted 3D Heavy Core Mace mid-dive */}
          <group ref={maceRef} position={[-0.65, 2.2, 0]}>
            {/* Breeze rod shaft */}
            <mesh position={[0, 0.45, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 1.15, 8]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.22} />
            </mesh>
            {/* Heavy core head */}
            <RoundedBox args={[0.56, 0.44, 0.56]} radius={0.05} smoothness={2} position={[0, -0.05, 0]} castShadow>
              <meshStandardMaterial color="#3F4452" metalness={0.92} roughness={0.22} />
            </RoundedBox>
            {/* Kinetic cyan core band */}
            <mesh position={[0, -0.05, 0]}>
              <boxGeometry args={[0.6, 0.12, 0.34]} />
              <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={2.0} />
            </mesh>
          </group>
          {/* Impact shockwave pulse */}
          <mesh ref={shockRef} position={[0.1, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.45, 0.58, 40]} />
            <meshBasicMaterial color="#DC2626" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}

      {/* ============ SCENE 3: ReachA / HitboxA / WallHitA ============ */}
      {step === 3 && (
        <group>
          <group ref={attackerRef} position={[-1.6, 0.18, 0]}>
            <VoxelFighter position={[0, 0, 0]} rotationY={Math.PI / 2} color="#2F333F" accent="#10B981" />
          </group>
          <VoxelFighter position={[1.6, 0.18, 0]} rotationY={-Math.PI / 2} color="#475569" accent="#DC2626" />
          {/* 3D Voxel barrier wall */}
          <RoundedBox args={[0.56, 1.9, 2.2]} radius={0.04} smoothness={2} position={[0, 1.12, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              color="#2A2D35"
              metalness={0.62}
              roughness={0.35}
              transparent
              opacity={0.78}
            />
          </RoundedBox>
          {/* Piercing crimson reach violation laser beam (`3.42b > 3.00b FLAG`) */}
          <mesh position={[0, 1.62, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.032, 0.032, 3.25, 10]} />
            <meshBasicMaterial color="#EF4444" toneMapped={false} />
          </mesh>
          {/* Wall occlusion ring indicator */}
          <mesh position={[0, 1.62, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.26, 0.03, 12, 28]} />
            <meshBasicMaterial color="#DC2626" toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* ============ SCENE 4: AutoClickerA / AutoTotemA ============ */}
      {step === 4 && (
        <group>
          {/* Rotating metallic-gold voxel Totem of Undying */}
          <group ref={totemRef} position={[0, 1.38, 0]}>
            <mesh position={[0, 0.25, 0]} castShadow>
              <boxGeometry args={[0.56, 0.46, 0.24]} />
              <meshStandardMaterial color="#EAB308" metalness={0.92} roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.02, 0]} castShadow>
              <boxGeometry args={[0.88, 0.22, 0.2]} />
              <meshStandardMaterial color="#CA8A04" metalness={0.9} roughness={0.24} />
            </mesh>
            <mesh position={[0, -0.34, 0]} castShadow>
              <boxGeometry args={[0.42, 0.46, 0.22]} />
              <meshStandardMaterial color="#EAB308" metalness={0.92} roughness={0.2} />
            </mesh>
            {/* Glowing emerald Totem eyes */}
            <mesh position={[-0.12, 0.28, 0.13]}>
              <boxGeometry args={[0.1, 0.1, 0.02]} />
              <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={2.2} />
            </mesh>
            <mesh position={[0.12, 0.28, 0.13]}>
              <boxGeometry args={[0.1, 0.1, 0.02]} />
              <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={2.2} />
            </mesh>
          </group>

          {/* Animated 3D translucent bar-graph towers (Emerald EXEMPT vs Crimson FLAG) */}
          {Array.from({ length: 10 }).map((_, i) => {
            const isMacro = i >= 5;
            const x = isMacro ? 1.0 + (i - 5) * 0.3 : -2.1 + i * 0.3;
            return (
              <mesh
                key={i}
                ref={(el) => {
                  barsRef.current[i] = el;
                }}
                position={[x, 0.6, 0]}
              >
                <boxGeometry args={[0.2, 1.0, 0.26]} />
                <meshStandardMaterial
                  color={isMacro ? '#DC2626' : '#10B981'}
                  emissive={isMacro ? '#DC2626' : '#10B981'}
                  emissiveIntensity={0.85}
                  transparent
                  opacity={0.85}
                  roughness={0.2}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

export const CombatDiorama3D: React.FC<CombatDiorama3DProps> = ({
  active = true,
  step,
}) => {
  return (
    <Canvas
      shadows="percentage"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: [0, 3.0, 7.1], fov: 34 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
        powerPreference: 'high-performance',
      }}
      className="w-full h-full"
    >
      <StudioRig accent="steel" />
      <DioramaScene step={step} />
      <ContactShadows
        frames={1}
        position={[0, -0.95, 0]}
        opacity={0.62}
        scale={11}
        blur={2.8}
        far={5}
        color="#020204"
      />
    </Canvas>
  );
};
