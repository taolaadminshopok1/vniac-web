import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { StudioRig } from './StudioRig';
import {
  ChromeToggleSwitch,
  DotMatrixWindow,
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
  const layer1Ref = useRef<THREE.Group>(null); // Front Armor Shell
  const layer2Ref = useRef<THREE.Group>(null); // Redstone Telemetry Backplane
  const layer3Ref = useRef<THREE.Group>(null); // Main Dark-Blue PCB + Rust die
  const layer4Ref = useRef<THREE.Group>(null); // Copper Heatsink + Turbine Fan
  const layer5Ref = useRef<THREE.Group>(null); // Rear Metal Chassis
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

  const shellLabelTex = useMemo(
    () =>
      createFaceplateLabelTexture(1024, 640, '#0D1526', (ctx, w, h) => {
        ctx.strokeStyle = 'rgba(147,197,253,0.18)';
        ctx.lineWidth = 3;
        ctx.strokeRect(20, 20, w - 40, h - 40);

        ctx.fillStyle = '#F5F0E6';
        ctx.font = 'bold 22px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('VNIAC // NATIVE CORE UNIT', 46, 56);
        ctx.fillStyle = '#60A5FA';
        ctx.textAlign = 'right';
        ctx.fillText('L7 OBF • 3-OS', w - 46, 56);

        // Horizontal SPRT Fader scale markings (1X -> 4X)
        ctx.fillStyle = '#F5F0E6';
        ctx.font = 'bold 17px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('SPRT FADER', 62, 412);
        const marks = ['1X', '2X', '3X', '4X'];
        marks.forEach((m, i) => {
          const x = 68 + i * 165;
          ctx.fillStyle = i === 3 ? '#DC2626' : 'rgba(245,240,230,0.75)';
          ctx.textAlign = 'center';
          ctx.fillText(m, x, 488);
          ctx.fillStyle = 'rgba(245,240,230,0.35)';
          ctx.fillRect(x - 1, 426, 2, 16);
        });

        // Bottom strip
        ctx.fillStyle = '#DC2626';
        ctx.font = 'bold 15px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('/DOCTOR', 838, 578);

        ctx.fillStyle = 'rgba(245,240,230,0.45)';
        ctx.font = '13px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('LINUX x64 / ARM64 • WINDOWS x64', 46, h - 42);
      }),
    []
  );

  useEffect(() => {
    return () => {
      oled.tex.dispose();
      chipTex.dispose();
      shellLabelTex.dispose();
    };
  }, [oled, chipTex, shellLabelTex]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    // Spin turbine cooling fan continuously inside copper heatsink layer
    if (fanRef.current) {
      fanRef.current.rotation.z -= delta * 7.8;
    }

    // Damp Z-axis explosion factor
    explodeRef.current = THREE.MathUtils.damp(
      explodeRef.current,
      step.explodeAmount,
      3.4,
      delta
    );
    const e = explodeRef.current;

    if (layer1Ref.current) layer1Ref.current.position.z = 0.24 + e * 1.48;
    if (layer2Ref.current) layer2Ref.current.position.z = 0.1 + e * 0.72;
    if (layer3Ref.current) layer3Ref.current.position.z = 0.0;
    if (layer4Ref.current) layer4Ref.current.position.z = -0.12 - e * 0.78;
    if (layer5Ref.current) layer5Ref.current.position.z = -0.26 - e * 1.5;

    // Animate horizontal SPRT fader (oscillates cleanly when on step 1!)
    const faderGoal =
      activeStep === 1
        ? 0.5 + Math.sin(t * 1.3) * 0.48
        : step.faderValue;
    faderValRef.current = THREE.MathUtils.damp(
      faderValRef.current,
      faderGoal,
      6.5,
      delta
    );
    if (faderHandleRef.current) {
      faderHandleRef.current.position.x = -1.48 + faderValRef.current * 1.92;
    }

    // Update OLED pixel display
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
      step.cameraPos[2] * (isNarrow ? 1.15 : 1),
      3.4,
      delta
    );
    const lookGoal = new THREE.Vector3(
      step.cameraTarget[0] * (isNarrow ? 0.18 : 1),
      step.cameraTarget[1] + (isNarrow ? -0.58 : 0),
      step.cameraTarget[2]
    );
    lookVec.lerp(lookGoal, Math.min(1, delta * 4.5));
    camera.lookAt(lookVec);

    if (rootRef.current) {
      const dist = camera.position.distanceTo(lookGoal);
      const visibleW = 2 * dist * Math.tan(fovRad / 2) * (size.width / Math.max(1, size.height));
      const baseSpan = activeStep === 0 ? 5.25 : 4.2;
      const fitScale = isNarrow ? Math.min(1.0, (visibleW * 0.88) / baseSpan) : 1.0;
      rootRef.current.scale.setScalar(
        THREE.MathUtils.damp(rootRef.current.scale.x, fitScale, 6, delta)
      );
      const targetRotY = activeStep === 0 ? -0.32 + state.pointer.x * 0.12 : state.pointer.x * 0.06;
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        targetRotY,
        3.5,
        delta
      );
      rootRef.current.position.y = THREE.MathUtils.damp(
        rootRef.current.position.y,
        (isNarrow ? 0.36 : 0.08) + Math.sin(t * 0.9) * 0.03,
        4,
        delta
      );
    }
  });

  return (
    <group ref={rootRef}>
      {/* Hairline telescoping corner guide rails aligning all 5 layers */}
      {[
        [-1.62, 0.92],
        [1.62, 0.92],
        [-1.62, -0.92],
        [1.62, -0.92],
      ].map(([rx, ry], idx) => (
        <mesh key={idx} position={[rx, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 3.45, 8]} />
          <meshStandardMaterial
            color="#60A5FA"
            metalness={0.9}
            roughness={0.2}
            transparent
            opacity={activeStep === 0 || activeStep === 2 ? 0.55 : 0.08}
          />
        </mesh>
      ))}

      {/* ================= LAYER 1: FRONT ARMOR SHELL ================= */}
      <group ref={layer1Ref}>
        <RoundedBox args={[3.78, 2.34, 0.16]} radius={0.07} smoothness={3} castShadow>
          <meshStandardMaterial
            color="#0D1526"
            metalness={0.56}
            roughness={0.48}
            bumpMap={textures.grainBump}
            bumpScale={0.01}
            roughnessMap={textures.grainRoughness}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.082]}>
          <planeGeometry args={[3.56, 2.14]} />
          <meshStandardMaterial
            map={shellLabelTex}
            metalness={0.44}
            roughness={0.5}
          />
        </mesh>
        <HexScrew position={[-1.64, 0.94, 0.085]} scale={0.85} />
        <HexScrew position={[1.64, 0.94, 0.085]} scale={0.85} />
        <HexScrew position={[-1.64, -0.94, 0.085]} scale={0.85} />
        <HexScrew position={[1.64, -0.94, 0.085]} scale={0.85} />

        {/* Recessed OLED Screen */}
        <group position={[-0.64, 0.34, 0.086]}>
          <RoundedBox args={[2.08, 1.18, 0.05]} radius={0.03} smoothness={2}>
            <meshStandardMaterial color="#060A14" metalness={0.85} roughness={0.26} />
          </RoundedBox>
          <mesh position={[0, 0, 0.028]}>
            <planeGeometry args={[1.96, 1.102]} />
            <meshBasicMaterial map={oled.tex} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.033]}>
            <planeGeometry args={[1.96, 1.102]} />
            <meshPhysicalMaterial
              color="#FFFFFF"
              transparent
              opacity={0.08}
              roughness={0.04}
              clearcoat={1}
            />
          </mesh>
        </group>

        {/* `80KB` Dot-Matrix Window */}
        <DotMatrixWindow
          position={[1.08, 0.62, 0.09]}
          width={0.96}
          height={0.34}
          text="80KB"
          color="#60A5FA"
          accentBar
        />

        {/* 5 micro toggle switches on right panel */}
        {[0, 1, 2, 3, 4].map((i) => (
          <ChromeToggleSwitch
            key={i}
            position={[0.62 + i * 0.23, 0.08, 0.085]}
            active={activeStep === i}
            onToggle={() => onSelectStep(i)}
            scale={0.48}
            ledColor="#60A5FA"
          />
        ))}

        {/* Horizontal stepped metal SPRT slider fader (`1X -> 4X`) */}
        <group position={[0, -0.5, 0.086]}>
          {/* Recessed dark track slot */}
          <mesh position={[-0.52, 0, 0.008]}>
            <boxGeometry args={[2.06, 0.075, 0.02]} />
            <meshStandardMaterial color="#030509" roughness={0.85} />
          </mesh>
          {/* Steel center rail */}
          <mesh position={[-0.52, 0, 0.015]}>
            <boxGeometry args={[1.96, 0.018, 0.014]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.25} />
          </mesh>
          {/* Animated stepped metal fader cap */}
          <group ref={faderHandleRef} position={[-0.52, 0, 0.04]}>
            <RoundedBox args={[0.24, 0.28, 0.09]} radius={0.018} smoothness={2} castShadow>
              <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.2} />
            </RoundedBox>
            {/* Crimson center groove */}
            <mesh position={[0, 0, 0.048]}>
              <boxGeometry args={[0.036, 0.24, 0.014]} />
              <meshStandardMaterial
                color="#DC2626"
                emissive="#DC2626"
                emissiveIntensity={0.8}
              />
            </mesh>
          </group>
        </group>

        {/* Crimson `/DOCTOR` keycap + Redstone jewel */}
        <TactileKeycap
          position={[1.18, -0.54, 0.088]}
          width={0.56}
          height={0.38}
          depth={0.11}
          color="#DC2626"
          glowColor="#22C55E"
          onPress={() => onSelectStep(4)}
        />
        <RedstoneJewel position={[1.58, -0.54, 0.09]} color="#3B82F6" scale={0.78} />
      </group>

      {/* ================= LAYER 2: ILLUMINATED REDSTONE BACKPLANE ================= */}
      <group ref={layer2Ref}>
        <RoundedBox args={[3.52, 2.08, 0.05]} radius={0.04} smoothness={2}>
          <meshStandardMaterial
            map={textures.backplaneMap}
            emissive="#7F1212"
            emissiveIntensity={0.48}
            transparent
            opacity={0.88}
            roughness={0.3}
            metalness={0.35}
          />
        </RoundedBox>
        {/* Zero-GC Ring Buffer LED strips */}
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[-1.15 + i * 0.33, 0, 0.032]}>
            <boxGeometry args={[0.14, 0.08, 0.016]} />
            <meshStandardMaterial
              color="#EF4444"
              emissive="#EF4444"
              emissiveIntensity={1.65}
            />
          </mesh>
        ))}
      </group>

      {/* ================= LAYER 3: MAIN DARK-BLUE PCB + RUST DIE ================= */}
      <group ref={layer3Ref}>
        <RoundedBox args={[3.56, 2.12, 0.07]} radius={0.04} smoothness={2} castShadow>
          <meshStandardMaterial
            map={textures.pcbMap}
            metalness={0.38}
            roughness={0.42}
          />
        </RoundedBox>

        {/* Raised silicon die silk-screened `RUST #![no_std]` / `JNI • 80KB` */}
        <group position={[0, 0, 0.068]}>
          {/* Substrate */}
          <mesh>
            <boxGeometry args={[0.92, 0.92, 0.05]} />
            <meshStandardMaterial color="#10294F" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Heat spreader die cap */}
          <mesh position={[0, 0, 0.038]}>
            <boxGeometry args={[0.76, 0.76, 0.034]} />
            <meshStandardMaterial map={chipTex} metalness={0.78} roughness={0.28} />
          </mesh>
        </group>

        {/* SMD Capacitors around processor */}
        {[-0.95, -0.78, 0.78, 0.95].map((cx, i) => (
          <group key={i}>
            <mesh position={[cx, 0.56, 0.052]}>
              <cylinderGeometry args={[0.065, 0.065, 0.11, 14]} />
              <meshStandardMaterial color="#9CA3AF" metalness={0.9} roughness={0.22} />
            </mesh>
            <mesh position={[cx, -0.56, 0.052]}>
              <boxGeometry args={[0.1, 0.14, 0.07]} />
              <meshStandardMaterial color="#D4A853" metalness={0.85} roughness={0.32} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================= LAYER 4: COPPER HEATSINK + SPINNING FAN ================= */}
      <group ref={layer4Ref}>
        {/* Copper-orange (#C86D2D) machined base plate */}
        <RoundedBox args={[3.56, 2.12, 0.12]} radius={0.05} smoothness={2} castShadow>
          <meshStandardMaterial
            color="#C86D2D"
            metalness={0.86}
            roughness={0.28}
            bumpMap={textures.copperBrushBump}
            bumpScale={0.014}
          />
        </RoundedBox>
        {/* Horizontal heatsink cooling fins (left & right) */}
        {Array.from({ length: 11 }).map((_, i) => {
          const fy = -0.82 + i * 0.164;
          return (
            <group key={i}>
              <mesh position={[-1.08, fy, 0.095]}>
                <boxGeometry args={[1.1, 0.045, 0.09]} />
                <meshStandardMaterial color="#D97E3C" metalness={0.88} roughness={0.26} />
              </mesh>
              <mesh position={[1.08, fy, 0.095]}>
                <boxGeometry args={[1.1, 0.045, 0.09]} />
                <meshStandardMaterial color="#D97E3C" metalness={0.88} roughness={0.26} />
              </mesh>
            </group>
          );
        })}

        {/* Circular fan shroud */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.068]}>
          <cylinderGeometry args={[0.68, 0.7, 0.11, 32]} />
          <meshStandardMaterial color="#0A0C12" metalness={0.78} roughness={0.38} />
        </mesh>

        {/* Actively spinning 9-blade cooling turbine fan */}
        <group ref={fanRef} position={[0, 0, 0.125]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.06, 20]} />
            <meshStandardMaterial color="#1E293B" metalness={0.88} roughness={0.24} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.032]}>
            <cylinderGeometry args={[0.1, 0.1, 0.015, 16]} />
            <meshStandardMaterial color="#C86D2D" metalness={0.9} roughness={0.2} />
          </mesh>
          {Array.from({ length: 9 }).map((_, b) => {
            const ang = (b / 9) * Math.PI * 2;
            return (
              <group key={b} rotation={[0, 0, ang]}>
                <mesh position={[0.42, 0, 0]} rotation={[0.46, 0, 0.2]}>
                  <boxGeometry args={[0.46, 0.12, 0.022]} />
                  <meshStandardMaterial color="#2C3240" metalness={0.62} roughness={0.32} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      {/* ================= LAYER 5: REAR METAL CHASSIS ================= */}
      <group ref={layer5Ref}>
        <RoundedBox args={[3.78, 2.34, 0.18]} radius={0.07} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial
            color="#0B0F1A"
            metalness={0.78}
            roughness={0.42}
            bumpMap={textures.grainBump}
            bumpScale={0.012}
          />
        </RoundedBox>
        {/* Engraved rear plaque (`VNIAC v2.2.0 — NATIVE CORE`) facing out & visible on explosion */}
        <mesh position={[0, 0, 0.095]}>
          <planeGeometry args={[2.56, 0.8]} />
          <meshStandardMaterial map={textures.rearPlaqueMap} metalness={0.72} roughness={0.34} />
        </mesh>
        {/* Engraved plaque also on back side */}
        <mesh position={[0, 0, -0.095]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.56, 0.8]} />
          <meshStandardMaterial map={textures.rearPlaqueMap} metalness={0.72} roughness={0.34} />
        </mesh>
        {/* Redstone power port on side edge */}
        <mesh position={[-1.9, -0.52, 0]}>
          <boxGeometry args={[0.06, 0.22, 0.12]} />
          <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={0.65} />
        </mesh>
        {/* 4 corner rubber isolation feet */}
        {[
          [-1.58, -1.2],
          [1.58, -1.2],
        ].map(([fx, fy], idx) => (
          <mesh key={idx} position={[fx, fy, 0]}>
            <boxGeometry args={[0.28, 0.07, 0.2]} />
            <meshStandardMaterial color="#040507" roughness={0.95} />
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
      shadows
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [3.35, 1.55, 4.95], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="w-full h-full"
    >
      <StudioRig tint="cobalt" />
      <ExplodedNativeModel {...props} />
      <ContactShadows
        frames={1}
        position={[0, -1.55, 0]}
        opacity={0.55}
        scale={11}
        blur={2.6}
        far={5}
        color="#01040B"
      />
    </Canvas>
  );
};
