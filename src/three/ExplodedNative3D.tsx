import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { StudioRig } from './StudioRig';
import {
  ChromeToggleSwitch,
  DotMatrixWindow,
  GlassScreenOverlay,
  HexScrew,
  RedstoneJewel,
  TactileKeycap,
} from './HardwareParts';
import {
  createFaceplateLabelTexture,
  createMetalChipTexture,
  getSharedTexturePack,
} from './ProceduralMaterials';
import { SCREEN_H, SCREEN_W, drawNativeScreen } from './PixelScreenRenderer';
import { NATIVE_STEPS } from '../data/vniacData';

interface ExplodedNative3DProps {
  activeStep: number;
  onSelectStep: (idx: number) => void;
}

const ExplodedNativeModel: React.FC<ExplodedNative3DProps> = ({
  activeStep,
  onSelectStep,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const layer1Ref = useRef<THREE.Group>(null);
  const layer2Ref = useRef<THREE.Group>(null);
  const layer3Ref = useRef<THREE.Group>(null);
  const layer4Ref = useRef<THREE.Group>(null);
  const layer5Ref = useRef<THREE.Group>(null);
  const fanRef = useRef<THREE.Group>(null);
  const faderHandleRef = useRef<THREE.Group>(null);
  const explodeRef = useRef(1);
  const faderValRef = useRef(0.45);
  const lookVec = useMemo(() => new THREE.Vector3(), []);
  const lastDrawRef = useRef(0);
  const { camera, size } = useThree();
  const textures = useMemo(() => getSharedTexturePack(), []);

  const step = NATIVE_STEPS[activeStep] ?? NATIVE_STEPS[0];

  const oled = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const ctx = canvas.getContext('2d')!;
    drawNativeScreen(ctx, 0, 0, 0.45);
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return { ctx, tex };
  }, []);

  const chipTex = useMemo(
    () => createMetalChipTexture('RUST #![no_std]', 'JNI • 80KB'),
    []
  );

  // Laser-etched transparent overlay over the Chiseled Obsidian Layer 1 shell
  const shellDecalTex = useMemo(
    () =>
      createFaceplateLabelTexture(1024, 640, (ctx, w, h) => {
        ctx.strokeStyle = 'rgba(147,197,253,0.3)';
        ctx.lineWidth = 3;
        ctx.strokeRect(20, 20, w - 40, h - 40);

        ctx.fillStyle = '#F5F0E6';
        ctx.font = 'bold 22px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('VNIAC // NATIVE CORE UNIT', 46, 54);
        ctx.fillStyle = '#93C5FD';
        ctx.textAlign = 'right';
        ctx.fillText('L7 OBF • 3-OS', w - 108, 54);

        // Redstone Comparator horizontal SPRT fader scale (1X - 2X - 3X - 4X)
        ctx.fillStyle = '#F5F0E6';
        ctx.font = 'bold 18px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('SPRT COMPARATOR', 58, 412);
        ['1X', '2X', '3X', '4X'].forEach((m, i) => {
          const x = 68 + i * 165;
          ctx.fillStyle = i === 3 ? '#EF4444' : '#F5F0E6';
          ctx.textAlign = 'center';
          ctx.fillText(m, x, 492);
          ctx.fillStyle = 'rgba(245,240,230,0.52)';
          ctx.fillRect(x - 1, 424, 3, 18);
        });

        ctx.fillStyle = '#EF4444';
        ctx.font = 'bold 16px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('/DOCTOR', 838, 576);

        ctx.fillStyle = 'rgba(245,240,230,0.68)';
        ctx.font = 'bold 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('LINUX x64 / ARM64 • WINDOWS x64', 46, h - 38);
      }),
    []
  );

  useEffect(() => {
    drawNativeScreen(oled.ctx, performance.now() / 1000, activeStep, faderValRef.current);
    oled.tex.needsUpdate = true;
  }, [activeStep, oled]);

  useEffect(() => {
    return () => {
      oled.tex.dispose();
      chipTex.dispose();
      shellDecalTex.dispose();
    };
  }, [oled, chipTex, shellDecalTex]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (fanRef.current) fanRef.current.rotation.z -= delta * 8.4;

    explodeRef.current = THREE.MathUtils.damp(
      explodeRef.current,
      step.explodeAmount,
      3.4,
      delta
    );
    const e = explodeRef.current;

    if (layer1Ref.current) layer1Ref.current.position.z = 0.28 + e * 1.54;
    if (layer2Ref.current) layer2Ref.current.position.z = 0.12 + e * 0.78;
    if (layer3Ref.current) layer3Ref.current.position.z = 0.0;
    if (layer4Ref.current) layer4Ref.current.position.z = -0.14 - e * 0.98;
    if (layer5Ref.current) layer5Ref.current.position.z = -0.32 - e * 1.78;

    const faderGoal =
      activeStep === 1 ? 0.5 + Math.sin(t * 1.3) * 0.48 : step.faderValue;
    faderValRef.current = THREE.MathUtils.damp(
      faderValRef.current,
      faderGoal,
      6.5,
      delta
    );
    if (faderHandleRef.current) {
      faderHandleRef.current.position.x = -1.48 + faderValRef.current * 1.92;
    }

    if (t - lastDrawRef.current > 0.036) {
      lastDrawRef.current = t;
      drawNativeScreen(oled.ctx, t, activeStep, faderValRef.current);
      oled.tex.needsUpdate = true;
    }

    const isNarrow = size.width < 768;
    const fovRad = THREE.MathUtils.degToRad(35);

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      step.cameraPos[0] * (isNarrow ? 0.42 : 1) + state.pointer.x * 0.16,
      3.4,
      delta
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      step.cameraPos[1] * (isNarrow ? 0.85 : 1) + state.pointer.y * 0.08,
      3.4,
      delta
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      step.cameraPos[2] * (isNarrow ? (activeStep === 4 ? 1.48 : 1.18) : 1),
      3.4,
      delta
    );
    const lookGoal = new THREE.Vector3(
      step.cameraTarget[0] * (isNarrow ? 0.16 : 1),
      step.cameraTarget[1] + (isNarrow ? -0.32 : 0),
      step.cameraTarget[2]
    );
    lookVec.lerp(lookGoal, Math.min(1, delta * 4.5));
    camera.lookAt(lookVec);

    if (rootRef.current) {
      const dist = camera.position.distanceTo(lookGoal);
      const visibleW =
        2 * dist * Math.tan(fovRad / 2) * (size.width / Math.max(1, size.height));
      const baseSpan = activeStep === 0 ? 5.35 : 4.25;
      const fitScale = isNarrow ? Math.min(1.0, (visibleW * 0.88) / baseSpan) : 1.0;
      rootRef.current.scale.setScalar(
        isNarrow
          ? fitScale
          : THREE.MathUtils.damp(rootRef.current.scale.x, fitScale, 8, delta)
      );
      const targetRotY =
        activeStep === 0 ? -0.44 + state.pointer.x * 0.12 : state.pointer.x * 0.06;
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        targetRotY,
        3.5,
        delta
      );
      rootRef.current.position.y = THREE.MathUtils.damp(
        rootRef.current.position.y,
        (isNarrow ? 0.18 : 0.34) + Math.sin(t * 0.9) * 0.028,
        4,
        delta
      );
    }
  });

  return (
    <group ref={rootRef}>
      {/* Brass corner standoff alignment rods linking the 5 exploded layers */}
      {[
        [-1.66, 0.96],
        [1.66, 0.96],
        [-1.66, -0.96],
        [1.66, -0.96],
      ].map(([rx, ry], idx) => (
        <mesh key={idx} position={[rx, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 3.65, 10]} />
          <meshStandardMaterial
            color="#D4A853"
            metalness={0.9}
            roughness={0.22}
            transparent
            opacity={activeStep === 0 || activeStep === 2 ? 0.85 : 0.12}
          />
        </mesh>
      ))}

      {/* ================= LAYER 1: FRONT OBSIDIAN/COBALT ARMOR SHELL ================= */}
      <group ref={layer1Ref}>
        <RoundedBox args={[3.82, 2.38, 0.18]} radius={0.07} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial
            map={textures.obsidian.map}
            bumpMap={textures.obsidian.bumpMap}
            bumpScale={0.028}
            roughnessMap={textures.obsidian.roughnessMap}
            color="#9DB2E6"
            metalness={0.52}
            roughness={0.44}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.094]}>
          <planeGeometry args={[3.6, 2.18]} />
          <meshStandardMaterial map={shellDecalTex} transparent roughness={0.4} metalness={0.12} />
        </mesh>
        <HexScrew position={[-1.66, 0.96, 0.096]} scale={0.88} />
        <HexScrew position={[1.66, 0.96, 0.096]} scale={0.88} />
        <HexScrew position={[-1.66, -0.96, 0.096]} scale={0.88} />
        <HexScrew position={[1.66, -0.96, 0.096]} scale={0.88} />

        {/* Deep beveled Netherite frame + Glass OLED */}
        <group position={[-0.64, 0.34, 0.098]}>
          <RoundedBox args={[2.14, 1.24, 0.075]} radius={0.036} smoothness={2} castShadow>
            <meshStandardMaterial
              map={textures.netherite.map}
              bumpMap={textures.netherite.bumpMap}
              bumpScale={0.015}
              metalness={0.88}
              roughness={0.26}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[1.96, 1.102]} />
            <meshBasicMaterial map={oled.tex} toneMapped={false} />
          </mesh>
          <GlassScreenOverlay width={1.96} height={1.102} position={[0, 0, 0.048]} />
        </group>

        {/* `80KB` Dot-Matrix Window */}
        <DotMatrixWindow
          position={[1.08, 0.62, 0.105]}
          width={0.98}
          height={0.34}
          text="80KB"
          color="#93C5FD"
          accentBar
        />

        {/* 5 micro industrial levers */}
        {[0, 1, 2, 3, 4].map((i) => (
          <ChromeToggleSwitch
            key={i}
            position={[0.62 + i * 0.23, 0.08, 0.096]}
            active={activeStep === i}
            onToggle={() => onSelectStep(i)}
            scale={0.48}
            ledColor="#60A5FA"
          />
        ))}

        {/* Redstone Comparator-style horizontal SPRT slider fader (`1X -> 4X`) */}
        <group position={[0, -0.5, 0.098]}>
          <mesh position={[-0.52, 0, 0.008]}>
            <boxGeometry args={[2.1, 0.09, 0.024]} />
            <meshStandardMaterial color="#090C14" roughness={0.85} />
          </mesh>
          <mesh position={[-0.52, 0, 0.018]}>
            <boxGeometry args={[1.98, 0.022, 0.018]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.2} />
          </mesh>
          {/* Twin Comparator redstone pips at ends */}
          <mesh position={[-1.56, 0, 0.026]}>
            <boxGeometry args={[0.045, 0.12, 0.024]} />
            <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={1.8} />
          </mesh>
          <mesh position={[0.52, 0, 0.026]}>
            <boxGeometry args={[0.045, 0.12, 0.024]} />
            <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={1.8} />
          </mesh>
          <group ref={faderHandleRef} position={[-0.52, 0, 0.05]}>
            <RoundedBox args={[0.26, 0.3, 0.11]} radius={0.02} smoothness={2} castShadow>
              <meshStandardMaterial color="#CBD5E1" metalness={0.94} roughness={0.18} />
            </RoundedBox>
            <mesh position={[0, 0, 0.058]}>
              <boxGeometry args={[0.044, 0.26, 0.016]} />
              <meshStandardMaterial
                color="#DC2626"
                emissive="#DC2626"
                emissiveIntensity={1.9}
              />
            </mesh>
          </group>
        </group>

        {/* Crimson `/DOCTOR` keycap + Redstone jewel */}
        <TactileKeycap
          position={[1.18, -0.54, 0.104]}
          width={0.56}
          height={0.38}
          depth={0.12}
          color="#DC2626"
          glowColor="#22C55E"
          legend="DOCTOR"
          onPress={() => onSelectStep(4)}
        />
        <RedstoneJewel position={[1.58, -0.54, 0.104]} color="#60A5FA" scale={0.82} />
      </group>

      {/* ================= LAYER 2: SMOKED-GLASS REDSTONE TELEMETRY BACKPLANE ================= */}
      <group ref={layer2Ref}>
        <RoundedBox args={[3.56, 2.1, 0.055]} radius={0.04} smoothness={2}>
          <meshPhysicalMaterial
            map={textures.backplaneMap}
            emissive="#DC2626"
            emissiveMap={textures.backplaneEmissive}
            emissiveIntensity={1.8}
            transparent
            opacity={0.78}
            roughness={0.14}
            metalness={0.22}
            clearcoat={1.0}
          />
        </RoundedBox>
        {/* Brass standoff collars */}
        {[
          [-1.66, 0.96],
          [1.66, 0.96],
          [-1.66, -0.96],
          [1.66, -0.96],
        ].map(([bx, by], i) => (
          <mesh key={i} position={[bx, by, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.09, 6]} />
            <meshStandardMaterial color="#D4A853" metalness={0.9} roughness={0.24} />
          </mesh>
        ))}
      </group>

      {/* ================= LAYER 3: DARK-BLUE/NETHERITE PCB + `RUST #![no_std]` DIE ================= */}
      <group ref={layer3Ref}>
        <RoundedBox args={[3.58, 2.14, 0.075]} radius={0.04} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial
            map={textures.pcbMap}
            bumpMap={textures.pcbBump}
            bumpScale={0.022}
            metalness={0.42}
            roughness={0.38}
          />
        </RoundedBox>

        {/* Raised brushed-steel silicon die package silk-screened `RUST #![no_std]` */}
        <group position={[0, 0, 0.075]}>
          <mesh castShadow>
            <boxGeometry args={[0.98, 0.98, 0.056]} />
            <meshStandardMaterial color="#1E3A8A" metalness={0.62} roughness={0.32} />
          </mesh>
          {/* Glowing Redstone contact pin border */}
          <mesh position={[0, 0, -0.02]}>
            <boxGeometry args={[1.06, 1.06, 0.018]} />
            <meshStandardMaterial
              color="#DC2626"
              emissive="#DC2626"
              emissiveIntensity={1.6}
            />
          </mesh>
          <mesh position={[0, 0, 0.044]} castShadow>
            <boxGeometry args={[0.8, 0.8, 0.036]} />
            <meshStandardMaterial map={chipTex} metalness={0.86} roughness={0.24} />
          </mesh>
        </group>

        {/* 3D SMD capacitors & gold resistors */}
        {[-1.08, -0.84, 0.84, 1.08].map((cx, i) => (
          <group key={i}>
            <mesh position={[cx, 0.56, 0.062]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.072, 0.072, 0.12, 16]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.2} />
            </mesh>
            <mesh position={[cx, -0.56, 0.054]} castShadow>
              <boxGeometry args={[0.12, 0.16, 0.08]} />
              <meshStandardMaterial color="#E0B45A" metalness={0.88} roughness={0.28} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================= LAYER 4: MINECRAFT CUT-COPPER HEATSINK + SPINNING TURBINE ================= */}
      <group ref={layer4Ref}>
        <RoundedBox args={[3.58, 2.14, 0.14]} radius={0.05} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial
            map={textures.copper.map}
            bumpMap={textures.copper.bumpMap}
            bumpScale={0.032}
            roughnessMap={textures.copper.roughnessMap}
            metalness={0.84}
            roughness={0.28}
          />
        </RoundedBox>
        {/* Extruded 3D Cut-Copper cooling fins */}
        {Array.from({ length: 11 }).map((_, i) => {
          const fy = -0.84 + i * 0.168;
          return (
            <group key={i}>
              <mesh position={[-1.08, fy, 0.115]} castShadow>
                <boxGeometry args={[1.14, 0.055, 0.11]} />
                <meshStandardMaterial
                  map={textures.copper.map}
                  metalness={0.86}
                  roughness={0.26}
                />
              </mesh>
              <mesh position={[1.08, fy, 0.115]} castShadow>
                <boxGeometry args={[1.14, 0.055, 0.11]} />
                <meshStandardMaterial
                  map={textures.copper.map}
                  metalness={0.86}
                  roughness={0.26}
                />
              </mesh>
            </group>
          );
        })}

        {/* Circular recessed Netherite turbine shroud */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.08]}>
          <cylinderGeometry args={[0.72, 0.74, 0.12, 32]} />
          <meshStandardMaterial
            map={textures.netherite.map}
            metalness={0.88}
            roughness={0.28}
          />
        </mesh>

        {/* Actively spinning 9-blade metallic turbine fan + glowing crimson hub */}
        <group ref={fanRef} position={[0, 0, 0.145]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.21, 0.21, 0.068, 24]} />
            <meshStandardMaterial color="#4B5563" metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.036]}>
            <cylinderGeometry args={[0.11, 0.11, 0.018, 16]} />
            <meshStandardMaterial
              color="#DC2626"
              emissive="#DC2626"
              emissiveIntensity={2.0}
            />
          </mesh>
          {Array.from({ length: 9 }).map((_, b) => {
            const ang = (b / 9) * Math.PI * 2;
            return (
              <group key={b} rotation={[0, 0, ang]}>
                <mesh position={[0.44, 0, 0]} rotation={[0.5, 0, 0.22]} castShadow>
                  <boxGeometry args={[0.48, 0.13, 0.024]} />
                  <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.22} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      {/* ================= LAYER 5: CHISELED REAR ARMOR CHASSIS ================= */}
      <group ref={layer5Ref}>
        <RoundedBox args={[3.82, 2.38, 0.2]} radius={0.07} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial
            map={textures.blackstone.map}
            bumpMap={textures.blackstone.bumpMap}
            bumpScale={0.028}
            roughnessMap={textures.blackstone.roughnessMap}
            metalness={0.62}
            roughness={0.38}
          />
        </RoundedBox>
        {/* Brushed-aluminum serial plaque (`VNIAC v2.2.0 — NATIVE CORE`) */}
        <mesh position={[0, 0, 0.105]}>
          <planeGeometry args={[2.68, 0.84]} />
          <meshStandardMaterial map={textures.rearPlaqueMap} metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, -0.105]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.68, 0.84]} />
          <meshStandardMaterial map={textures.rearPlaqueMap} metalness={0.78} roughness={0.28} />
        </mesh>
        {/* Recessed rear ventilation slots left & right */}
        {[-1.56, 1.56].map((vx, side) =>
          [-0.5, -0.25, 0, 0.25, 0.5].map((vy, i) => (
            <mesh key={`${side}-${i}`} position={[vx, vy, 0.105]}>
              <boxGeometry args={[0.3, 0.06, 0.02]} />
              <meshStandardMaterial color="#0A0B0F" roughness={0.9} />
            </mesh>
          ))
        )}
        {/* Metallic Redstone power port on side */}
        <mesh position={[-1.93, -0.52, 0]} castShadow>
          <boxGeometry args={[0.08, 0.26, 0.14]} />
          <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={1.6} />
        </mesh>
        {/* Corner mounting bosses */}
        {[
          [-1.62, -1.23],
          [1.62, -1.23],
        ].map(([fx, fy], idx) => (
          <mesh key={idx} position={[fx, fy, 0]}>
            <boxGeometry args={[0.32, 0.09, 0.22]} />
            <meshStandardMaterial color="#272A34" metalness={0.72} roughness={0.48} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const ExplodedNative3D: React.FC<ExplodedNative3DProps & { active?: boolean }> = ({
  active = true,
  ...props
}) => {
  return (
    <Canvas
      shadows="percentage"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: [3.35, 1.55, 4.95], fov: 35 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
        powerPreference: 'high-performance',
      }}
      className="w-full h-full"
    >
      <StudioRig tint="cobalt" />
      <ExplodedNativeModel {...props} />
      <ContactShadows
        frames={1}
        position={[0, -1.62, 0]}
        opacity={0.62}
        scale={11.5}
        blur={2.6}
        far={5}
        color="#01040B"
      />
    </Canvas>
  );
};
