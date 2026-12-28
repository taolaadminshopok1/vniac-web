import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { StudioRig } from './StudioRig';
import {
  ChromeToggleSwitch,
  DotMatrixWindow,
  GlassScreenOverlay,
  HexScrew,
  KnurledKnob,
  RedstoneJewel,
  TactileKeycap,
} from './HardwareParts';
import {
  createFaceplateLabelTexture,
  getSharedTexturePack,
} from './ProceduralMaterials';
import { SCREEN_H, SCREEN_W, drawCombatScreen } from './PixelScreenRenderer';
import { COMBAT_STEPS } from '../data/vniacData';

interface CombatDeckSceneProps {
  activeStep: number;
  onSelectStep: (idx: number) => void;
  onRecordPulse?: () => void;
}

const CombatDeckModel: React.FC<CombatDeckSceneProps> = ({
  activeStep,
  onSelectStep,
  onRecordPulse,
}) => {
  const deckRef = useRef<THREE.Group>(null);
  const lookVec = useMemo(() => new THREE.Vector3(), []);
  const lastDrawRef = useRef(0);
  const [recordFlash, setRecordFlash] = useState(false);
  const { camera, size } = useThree();
  const textures = useMemo(() => getSharedTexturePack(), []);

  const step = COMBAT_STEPS[activeStep] ?? COMBAT_STEPS[0];

  const oled = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const ctx = canvas.getContext('2d')!;
    drawCombatScreen(ctx, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return { ctx, tex };
  }, []);

  // Crisp laser-etched transparent silkscreen overlay directly on Polished Blackstone plate
  const decalTex = useMemo(
    () =>
      createFaceplateLabelTexture(1024, 512, (ctx, w, h) => {
        ctx.strokeStyle = 'rgba(245,240,230,0.22)';
        ctx.lineWidth = 3;
        ctx.strokeRect(20, 20, w - 40, h - 40);

        ctx.fillStyle = '#F5F0E6';
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('VNIAC // REDSTONE TACTICAL DECK', 44, 50);

        ctx.fillStyle = '#E2E8F0';
        ctx.textAlign = 'right';
        ctx.fillText('12 ACTIVE CHECKS • PACKET-FIRST', w - 44, 50);

        // Engraved radial dial tick arcs for GCD, SPRT, PING
        const knobLabels = ['GCD', 'SPRT', 'PING'];
        knobLabels.forEach((lbl, i) => {
          const kx = 678 + i * 114;
          const ky = 104;
          ctx.strokeStyle = 'rgba(245,240,230,0.42)';
          ctx.lineWidth = 2;
          for (let d = 0; d <= 8; d++) {
            const ang = Math.PI * 0.78 + (d / 8) * Math.PI * 1.44;
            ctx.beginPath();
            ctx.moveTo(kx + Math.cos(ang) * 44, ky + Math.sin(ang) * 44);
            ctx.lineTo(kx + Math.cos(ang) * 53, ky + Math.sin(ang) * 53);
            ctx.stroke();
          }
          ctx.fillStyle = '#F5F0E6';
          ctx.font = 'bold 17px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(lbl, kx, 174);
        });

        ctx.strokeStyle = 'rgba(245,240,230,0.24)';
        ctx.beginPath();
        ctx.moveTo(48, 338);
        ctx.lineTo(618, 338);
        ctx.stroke();

        const switches = ['AIM', 'CRYSTAL', 'MACE', 'REACH', 'CLICK'];
        switches.forEach((lbl, i) => {
          const sx = 104 + i * 112;
          ctx.fillStyle = '#F5F0E6';
          ctx.font = 'bold 16px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(lbl, sx, 472);
        });

        ctx.fillStyle = '#EF4444';
        ctx.font = 'bold 15px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('/VNIAC RECORD', 886, 472);
      }),
    []
  );

  useEffect(() => {
    drawCombatScreen(oled.ctx, performance.now() / 1000, activeStep);
    oled.tex.needsUpdate = true;
  }, [activeStep, oled]);

  useEffect(() => {
    return () => {
      oled.tex.dispose();
      decalTex.dispose();
    };
  }, [oled, decalTex]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (t - lastDrawRef.current > 0.035) {
      lastDrawRef.current = t;
      drawCombatScreen(oled.ctx, t, activeStep);
      oled.tex.needsUpdate = true;
    }

    const isNarrow = size.width < 768;
    const fovRad = THREE.MathUtils.degToRad(36);
    const goalCamX = step.cameraPos[0] * (isNarrow ? 0.14 : 1.0) + state.pointer.x * 0.18;
    const goalCamY = step.cameraPos[1] * (isNarrow ? 0.85 : 1.0) + state.pointer.y * 0.1;
    const goalCamZ = step.cameraPos[2] * (isNarrow ? 1.08 : 1.0);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, goalCamX, 3.8, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, goalCamY, 3.8, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, goalCamZ, 3.8, delta);

    const lookGoal = new THREE.Vector3(
      step.cameraTarget[0] * (isNarrow ? 0.12 : 1),
      step.cameraTarget[1] + (isNarrow ? -0.58 : 0),
      step.cameraTarget[2]
    );
    lookVec.lerp(lookGoal, Math.min(1, delta * 4.5));
    camera.lookAt(lookVec);

    if (deckRef.current) {
      const dist = camera.position.distanceTo(lookGoal);
      const visibleW =
        2 * dist * Math.tan(fovRad / 2) * (size.width / Math.max(1, size.height));
      const fitScale = isNarrow ? Math.min(1.0, (visibleW * 0.9) / 4.72) : 1.0;
      // Snap immediately on mobile so screenshots never catch unscaled wide geometry
      deckRef.current.scale.setScalar(
        isNarrow
          ? fitScale
          : THREE.MathUtils.damp(deckRef.current.scale.x, fitScale, 8, delta)
      );
      deckRef.current.position.y = THREE.MathUtils.damp(
        deckRef.current.position.y,
        isNarrow ? 0.3 : 0.24,
        4,
        delta
      );
      deckRef.current.rotation.x = THREE.MathUtils.damp(
        deckRef.current.rotation.x,
        (isNarrow ? -0.24 : -0.5) + state.pointer.y * 0.04,
        4,
        delta
      );
      deckRef.current.rotation.y = THREE.MathUtils.damp(
        deckRef.current.rotation.y,
        state.pointer.x * 0.05,
        4,
        delta
      );
    }
  });

  const handleRecord = () => {
    setRecordFlash(true);
    onRecordPulse?.();
    setTimeout(() => setRecordFlash(false), 650);
  };

  return (
    <group ref={deckRef} position={[0, 0.24, 0]}>
      {/* Main heavy chamfered Polished Blackstone chassis */}
      <RoundedBox args={[4.46, 2.28, 0.48]} radius={0.08} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial
          map={textures.blackstone.map}
          bumpMap={textures.blackstone.bumpMap}
          bumpScale={0.028}
          roughnessMap={textures.blackstone.roughnessMap}
          metalness={0.42}
          roughness={0.56}
        />
      </RoundedBox>

      {/* Raised brushed Netherite side armor bumpers */}
      {[-2.24, 2.24].map((rx, i) => (
        <group key={i} position={[rx, 0, 0.02]}>
          <RoundedBox args={[0.18, 2.38, 0.56]} radius={0.036} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial
              map={textures.netherite.map}
              bumpMap={textures.netherite.bumpMap}
              bumpScale={0.018}
              roughnessMap={textures.netherite.roughnessMap}
              metalness={0.88}
              roughness={0.26}
            />
          </RoundedBox>
          {/* Glowing redstone accent strip along outer bumper */}
          <mesh position={[rx < 0 ? -0.095 : 0.095, 0, 0]}>
            <boxGeometry args={[0.02, 1.35, 0.08]} />
            <meshStandardMaterial
              color="#DC2626"
              emissive="#DC2626"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}

      {/* Laser-etched silkscreen decal layer above Blackstone face */}
      <mesh position={[0, 0, 0.244]}>
        <planeGeometry args={[4.2, 2.08]} />
        <meshStandardMaterial
          map={decalTex}
          emissive="#F5F0E6"
          emissiveMap={decalTex}
          emissiveIntensity={0.42}
          transparent
          roughness={0.4}
          metalness={0.1}
        />
      </mesh>

      {/* 4 recessed slotted corner Netherite hex screws */}
      <HexScrew position={[-1.96, 0.9, 0.246]} scale={0.92} />
      <HexScrew position={[1.96, 0.9, 0.246]} scale={0.92} />
      <HexScrew position={[-1.96, -0.9, 0.246]} scale={0.92} />
      <HexScrew position={[1.96, -0.9, 0.246]} scale={0.92} />

      {/* Deep beveled Netherite frame + recessed glass OLED screen */}
      <group position={[-0.78, 0.22, 0.252]}>
        <RoundedBox args={[2.38, 1.38, 0.085]} radius={0.04} smoothness={2} castShadow>
          <meshStandardMaterial
            map={textures.netherite.map}
            bumpMap={textures.netherite.bumpMap}
            bumpScale={0.014}
            metalness={0.88}
            roughness={0.26}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[2.16, 1.215]} />
          <meshBasicMaterial map={oled.tex} toneMapped={false} />
        </mesh>
        <GlassScreenOverlay width={2.16} height={1.215} position={[0, 0, 0.054]} />
      </group>

      {/* 3 knurled Netherite rotary dials (`GCD`, `SPRT`, `PING`) */}
      <KnurledKnob
        position={[0.66, 0.62, 0.246]}
        radius={0.165}
        height={0.14}
        targetAngle={step.knobTargets[0] * 1.9}
        accentColor="#F5F0E6"
      />
      <KnurledKnob
        position={[1.14, 0.62, 0.246]}
        radius={0.165}
        height={0.14}
        targetAngle={step.knobTargets[1] * 1.9}
        accentColor="#DC2626"
      />
      <KnurledKnob
        position={[1.62, 0.62, 0.246]}
        radius={0.165}
        height={0.14}
        targetAngle={step.knobTargets[2] * 1.9}
        accentColor="#F5F0E6"
      />

      {/* Recessed Dot-Matrix `v2.2` display + Redstone Lamp */}
      <DotMatrixWindow
        position={[1.05, 0.05, 0.252]}
        width={0.96}
        height={0.34}
        text="v2.2"
        color="#F5F0E6"
        accentBar
      />
      <RedstoneJewel
        position={[1.74, 0.05, 0.255]}
        color={recordFlash ? '#22C55E' : '#DC2626'}
        scale={1.1}
      />

      {/* 5 Interactive Minecraft Redstone / Industrial toggle levers */}
      {COMBAT_STEPS.map((s, idx) => (
        <ChromeToggleSwitch
          key={s.id}
          position={[-1.68 + idx * 0.46, -0.68, 0.248]}
          active={activeStep === idx}
          onToggle={() => onSelectStep(idx)}
          scale={0.95}
          ledColor="#EF4444"
        />
      ))}

      {/* Stepped Crimson `/VNIAC RECORD` mechanical keycap */}
      <TactileKeycap
        position={[1.55, -0.62, 0.252]}
        width={0.62}
        height={0.44}
        depth={0.14}
        color="#DC2626"
        glowColor={recordFlash ? '#22C55E' : '#DC2626'}
        legend="RECORD"
        onPress={handleRecord}
      />
    </group>
  );
};

export const CombatDeck3D: React.FC<CombatDeckSceneProps & { active?: boolean }> = ({
  active = true,
  ...props
}) => {
  return (
    <Canvas
      shadows="percentage"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: [0.2, 2.25, 4.95], fov: 36 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
        powerPreference: 'high-performance',
      }}
      className="w-full h-full"
    >
      <StudioRig tint="slate" />
      <CombatDeckModel {...props} />
      <ContactShadows
        frames={1}
        position={[0, -1.3, 0]}
        opacity={0.62}
        scale={11}
        blur={2.5}
        far={4.5}
        color="#020305"
      />
    </Canvas>
  );
};
