import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { StudioRig } from './StudioRig';
import {
  ChromeToggleSwitch,
  DotMatrixWindow,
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

  const faceplateTex = useMemo(
    () =>
      createFaceplateLabelTexture(1024, 512, '#101218', (ctx, w, h) => {
        ctx.strokeStyle = 'rgba(245,240,230,0.13)';
        ctx.lineWidth = 3;
        ctx.strokeRect(20, 20, w - 40, h - 40);

        ctx.fillStyle = '#F5F0E6';
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('VNIAC // COMBAT TACTICAL DECK', 44, 52);

        ctx.fillStyle = '#94A3B8';
        ctx.textAlign = 'right';
        ctx.fillText('12 ACTIVE CHECKS  •  PACKET-FIRST', w - 44, 52);

        // Rotary knob labels on right deck
        const knobLabels = ['GCD', 'SPRT', 'PING'];
        knobLabels.forEach((lbl, i) => {
          const kx = 678 + i * 112;
          ctx.fillStyle = 'rgba(245,240,230,0.75)';
          ctx.font = 'bold 16px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(lbl, kx, 166);
        });

        // Switch bank divider & labels
        ctx.strokeStyle = 'rgba(245,240,230,0.18)';
        ctx.beginPath();
        ctx.moveTo(46, 336);
        ctx.lineTo(610, 336);
        ctx.stroke();

        const switches = ['AIM', 'CRYSTAL', 'MACE', 'REACH', 'CLICK'];
        switches.forEach((lbl, i) => {
          const sx = 104 + i * 112;
          ctx.fillStyle = 'rgba(245,240,230,0.72)';
          ctx.font = 'bold 15px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(lbl, sx, 468);
        });

        // /RECORD mechanical key silkscreen
        ctx.fillStyle = '#DC2626';
        ctx.font = 'bold 16px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('/RECORD', 892, 468);
      }),
    []
  );

  useEffect(() => {
    return () => {
      oled.tex.dispose();
      faceplateTex.dispose();
    };
  }, [oled, faceplateTex]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (t - lastDrawRef.current > 0.035) {
      lastDrawRef.current = t;
      drawCombatScreen(oled.ctx, t, activeStep);
      oled.tex.needsUpdate = true;
    }

    const isNarrow = size.width < 768;
    const fovRad = THREE.MathUtils.degToRad(36);
    const goalCamX = step.cameraPos[0] * (isNarrow ? 0.16 : 1.0) + state.pointer.x * 0.18;
    const goalCamY = step.cameraPos[1] * (isNarrow ? 0.88 : 1.0) + state.pointer.y * 0.1;
    const goalCamZ = step.cameraPos[2] * (isNarrow ? 1.12 : 1.0);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, goalCamX, 3.8, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, goalCamY, 3.8, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, goalCamZ, 3.8, delta);

    const lookGoal = new THREE.Vector3(
      step.cameraTarget[0] * (isNarrow ? 0.15 : 1),
      step.cameraTarget[1] + (isNarrow ? -0.58 : 0),
      step.cameraTarget[2]
    );
    lookVec.lerp(lookGoal, Math.min(1, delta * 4.5));
    camera.lookAt(lookVec);

    if (deckRef.current) {
      const dist = camera.position.distanceTo(lookGoal);
      const visibleW = 2 * dist * Math.tan(fovRad / 2) * (size.width / Math.max(1, size.height));
      const fitScale = isNarrow ? Math.min(1.0, (visibleW * 0.9) / 4.58) : 1.0;
      deckRef.current.scale.setScalar(
        THREE.MathUtils.damp(deckRef.current.scale.x, fitScale, 6, delta)
      );
      deckRef.current.position.y = THREE.MathUtils.damp(
        deckRef.current.position.y,
        isNarrow ? 0.34 : 0.22,
        4,
        delta
      );
      deckRef.current.rotation.x = THREE.MathUtils.damp(
        deckRef.current.rotation.x,
        (isNarrow ? -0.26 : -0.54) + state.pointer.y * 0.04,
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
    <group ref={deckRef} position={[0, 0.22, 0]}>
      {/* Main matte titanium-obsidian console chassis */}
      <RoundedBox args={[4.42, 2.24, 0.44]} radius={0.08} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial
          color="#13161E"
          metalness={0.55}
          roughness={0.54}
          bumpMap={textures.grainBump}
          bumpScale={0.012}
          roughnessMap={textures.grainRoughness}
        />
      </RoundedBox>

      {/* Brushed side armor rails */}
      <RoundedBox args={[0.14, 2.32, 0.48]} radius={0.03} smoothness={2} position={[-2.2, 0, 0]}>
        <meshStandardMaterial color="#202430" metalness={0.85} roughness={0.32} />
      </RoundedBox>
      <RoundedBox args={[0.14, 2.32, 0.48]} radius={0.03} smoothness={2} position={[2.2, 0, 0]}>
        <meshStandardMaterial color="#202430" metalness={0.85} roughness={0.32} />
      </RoundedBox>

      {/* Silkscreen top faceplate */}
      <mesh position={[0, 0, 0.222]}>
        <planeGeometry args={[4.16, 2.04]} />
        <meshStandardMaterial
          map={faceplateTex}
          metalness={0.48}
          roughness={0.52}
          bumpMap={textures.grainBump}
          bumpScale={0.006}
        />
      </mesh>

      {/* 4 corner machined hex screws */}
      <HexScrew position={[-1.94, 0.88, 0.224]} scale={0.9} />
      <HexScrew position={[1.94, 0.88, 0.224]} scale={0.9} />
      <HexScrew position={[-1.94, -0.88, 0.224]} scale={0.9} />
      <HexScrew position={[1.94, -0.88, 0.224]} scale={0.9} />

      {/* Live 256x144 Minecraft pixel-art OLED display */}
      <group position={[-0.78, 0.2, 0.23]}>
        <RoundedBox args={[2.32, 1.32, 0.06]} radius={0.035} smoothness={2}>
          <meshStandardMaterial color="#0A0B0F" metalness={0.82} roughness={0.28} />
        </RoundedBox>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[2.16, 1.215]} />
          <meshBasicMaterial map={oled.tex} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.038]}>
          <planeGeometry args={[2.16, 1.215]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            transparent
            opacity={0.07}
            roughness={0.05}
            metalness={0.1}
            clearcoat={1}
          />
        </mesh>
      </group>

      {/* 3 animated machined knurled rotary knobs (GCD, SPRT, PING) */}
      <KnurledKnob
        position={[0.66, 0.62, 0.224]}
        radius={0.16}
        height={0.13}
        targetAngle={step.knobTargets[0] * 1.9}
        accentColor="#F5F0E6"
      />
      <KnurledKnob
        position={[1.14, 0.62, 0.224]}
        radius={0.16}
        height={0.13}
        targetAngle={step.knobTargets[1] * 1.9}
        accentColor="#DC2626"
      />
      <KnurledKnob
        position={[1.62, 0.62, 0.224]}
        radius={0.16}
        height={0.13}
        targetAngle={step.knobTargets[2] * 1.9}
        accentColor="#F5F0E6"
      />

      {/* Built-in Dot-Matrix `v2.2` display + Redstone Lamp */}
      <DotMatrixWindow
        position={[1.05, 0.05, 0.23]}
        width={0.96}
        height={0.34}
        text="v2.2"
        color="#F5F0E6"
        accentBar
      />
      <RedstoneJewel
        position={[1.72, 0.05, 0.23]}
        color={recordFlash ? '#22C55E' : '#DC2626'}
        scale={1.1}
      />

      {/* 5 Interactive brushed chrome toggle switches */}
      {COMBAT_STEPS.map((s, idx) => (
        <ChromeToggleSwitch
          key={s.id}
          position={[-1.68 + idx * 0.46, -0.68, 0.224]}
          active={activeStep === idx}
          onToggle={() => onSelectStep(idx)}
          scale={0.92}
        />
      ))}

      {/* Tactile bright Crimson `/RECORD` mechanical keycap */}
      <TactileKeycap
        position={[1.55, -0.62, 0.224]}
        width={0.62}
        height={0.44}
        depth={0.13}
        color="#DC2626"
        glowColor={recordFlash ? '#22C55E' : '#DC2626'}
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
      shadows
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [0.2, 2.25, 4.95], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="w-full h-full"
    >
      <StudioRig tint="slate" />
      <CombatDeckModel {...props} />
      <ContactShadows
        frames={1}
        position={[0, -1.25, 0]}
        opacity={0.58}
        scale={10}
        blur={2.5}
        far={4}
        color="#020305"
      />
    </Canvas>
  );
};
