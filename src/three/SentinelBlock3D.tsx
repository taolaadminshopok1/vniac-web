import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { StudioRig } from './StudioRig';
import {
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
import { SCREEN_H, SCREEN_W, drawSentinelScreen } from './PixelScreenRenderer';

const SentinelModel: React.FC = () => {
  const unitRef = useRef<THREE.Group>(null);
  const lastDrawRef = useRef(0);
  const [pulseCount, setPulseCount] = useState(0);
  const { size } = useThree();
  const textures = useMemo(() => getSharedTexturePack(), []);

  // Dedicated 256x144 pixel-art OLED canvas texture (THREE.NearestFilter)
  const oled = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const ctx = canvas.getContext('2d')!;
    drawSentinelScreen(ctx, 0, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return { ctx, tex };
  }, []);

  // Crisp silkscreen markings decal
  const faceplateTex = useMemo(
    () =>
      createFaceplateLabelTexture(512, 768, '#0A0A0D', (ctx, w, h) => {
        // Subtle recessed inner hairline border
        ctx.strokeStyle = 'rgba(245,240,230,0.12)';
        ctx.lineWidth = 3;
        ctx.strokeRect(20, 20, w - 40, h - 40);

        // Top markings
        ctx.fillStyle = '#F5F0E6';
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('VNIAC // SENTINEL-01', 40, 56);
        ctx.fillStyle = '#DC2626';
        ctx.textAlign = 'right';
        ctx.fillText('v2.2.0', w - 40, 56);

        // Dial silkscreen labels & radial tick arcs
        const drawDialScale = (cx: number, cy: number, label: string) => {
          ctx.strokeStyle = 'rgba(245,240,230,0.35)';
          ctx.lineWidth = 2;
          for (let i = 0; i <= 10; i++) {
            const ang = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
            const x1 = cx + Math.cos(ang) * 58;
            const y1 = cy + Math.sin(ang) * 58;
            const x2 = cx + Math.cos(ang) * 68;
            const y2 = cy + Math.sin(ang) * 68;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
          ctx.fillStyle = 'rgba(245,240,230,0.75)';
          ctx.font = 'bold 18px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, cx, cy + 88);
        };

        drawDialScale(156, 384, 'SENS');
        drawDialScale(356, 384, 'SPRT');

        // Bottom glyph labels
        ctx.fillStyle = 'rgba(245,240,230,0.46)';
        ctx.font = '14px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('RUST / JNI  •  64-TICK  •  ZERO-GC', w / 2, h - 42);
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
    // Update pixel OLED at ~30Hz
    if (t - lastDrawRef.current > 0.033) {
      lastDrawRef.current = t;
      drawSentinelScreen(oled.ctx, t, state.pointer.x, state.pointer.y);
      oled.tex.needsUpdate = true;
    }

    if (unitRef.current) {
      const isMobile = size.width < 768;
      const mobileShift = isMobile ? 0 : 0.48;
      const targetRotY = -0.26 + state.pointer.x * 0.24;
      const targetRotX = 0.06 - state.pointer.y * 0.14;
      const targetY =
        (isMobile ? 0.86 : 0.05) + Math.sin(t * 1.15) * 0.035;
      unitRef.current.rotation.y = THREE.MathUtils.damp(
        unitRef.current.rotation.y,
        targetRotY,
        4.2,
        delta
      );
      unitRef.current.rotation.x = THREE.MathUtils.damp(
        unitRef.current.rotation.x,
        targetRotX,
        4.2,
        delta
      );
      unitRef.current.position.x = THREE.MathUtils.damp(
        unitRef.current.position.x,
        mobileShift,
        5,
        delta
      );
      unitRef.current.position.y = THREE.MathUtils.damp(
        unitRef.current.position.y,
        targetY,
        5,
        delta
      );
    }
  });

  const responsiveScale = size.width < 640 ? 0.5 : size.width < 1024 ? 0.86 : 1.04;

  return (
    <group ref={unitRef} scale={responsiveScale}>
      {/* Main vertical matte-obsidian chamfered command-block enclosure */}
      <RoundedBox args={[2.08, 3.04, 0.72]} radius={0.1} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial
          color="#0B0B0F"
          metalness={0.42}
          roughness={0.62}
          bumpMap={textures.grainBump}
          bumpScale={0.012}
          roughnessMap={textures.grainRoughness}
        />
      </RoundedBox>

      {/* Pixel-notched corner armor guards (Minecraft Command-Block DNA) */}
      {[
        [-0.99, 1.46],
        [0.99, 1.46],
        [-0.99, -1.46],
        [0.99, -1.46],
      ].map(([cx, cy], idx) => (
        <RoundedBox
          key={idx}
          args={[0.24, 0.24, 0.78]}
          radius={0.025}
          smoothness={2}
          position={[cx, cy, 0]}
          castShadow
        >
          <meshStandardMaterial
            color="#15171F"
            metalness={0.78}
            roughness={0.34}
            bumpMap={textures.grainBump}
            bumpScale={0.008}
          />
        </RoundedBox>
      ))}

      {/* Subtle crimson recessed waist trim stripe */}
      <mesh position={[0, -0.45, -0.02]}>
        <boxGeometry args={[2.11, 0.036, 0.74]} />
        <meshStandardMaterial
          color="#DC2626"
          emissive="#DC2626"
          emissiveIntensity={0.45}
          roughness={0.35}
        />
      </mesh>

      {/* Side machined cooling vent slots */}
      {[-0.3, -0.1, 0.1, 0.3, 0.5, 0.7].map((vy, i) => (
        <group key={i}>
          <mesh position={[-1.045, vy, 0]}>
            <boxGeometry args={[0.03, 0.055, 0.38]} />
            <meshStandardMaterial color="#030305" roughness={0.9} />
          </mesh>
          <mesh position={[1.045, vy, 0]}>
            <boxGeometry args={[0.03, 0.055, 0.38]} />
            <meshStandardMaterial color="#030305" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Front silkscreen anodized plate */}
      <mesh position={[0, 0, 0.362]}>
        <planeGeometry args={[1.88, 2.84]} />
        <meshStandardMaterial
          map={faceplateTex}
          metalness={0.46}
          roughness={0.56}
          bumpMap={textures.grainBump}
          bumpScale={0.008}
        />
      </mesh>

      {/* 4 corner machined hex screws */}
      <HexScrew position={[-0.84, 1.32, 0.364]} />
      <HexScrew position={[0.84, 1.32, 0.364]} />
      <HexScrew position={[-0.84, -1.32, 0.364]} />
      <HexScrew position={[0.84, -1.32, 0.364]} />

      {/* Top recessed OLED bezel cavity with Sentinel Radar Eyes */}
      <group position={[0, 0.68, 0.365]}>
        <RoundedBox args={[1.66, 0.99, 0.08]} radius={0.04} smoothness={2}>
          <meshStandardMaterial color="#12141B" metalness={0.8} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0, 0.041]}>
          <planeGeometry args={[1.52, 0.855]} />
          <meshBasicMaterial map={oled.tex} toneMapped={false} />
        </mesh>
        {/* Specular protective glass sheet */}
        <mesh position={[0, 0, 0.046]}>
          <planeGeometry args={[1.52, 0.855]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            transparent
            opacity={0.075}
            roughness={0.04}
            metalness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.04}
          />
        </mesh>
      </group>

      {/* 2 machined knurled metallic rotary dials (SENS, SPRT) */}
      <KnurledKnob
        position={[-0.38, -0.02, 0.364]}
        radius={0.19}
        height={0.15}
        targetAngle={0.45 + pulseCount * 0.3}
        accentColor="#F5F0E6"
        pointerFollow
      />
      <KnurledKnob
        position={[0.38, -0.02, 0.364]}
        radius={0.19}
        height={0.15}
        targetAngle={-0.35 - pulseCount * 0.25}
        accentColor="#DC2626"
        pointerFollow
      />

      {/* Glowing Redstone status jewel between top screen and dials */}
      <RedstoneJewel position={[0, 0.06, 0.37]} scale={0.95} />

      {/* 3 tactile dark-stone mini keycaps arranged as Minecraft command glyph */}
      <TactileKeycap
        position={[-0.44, -0.78, 0.365]}
        width={0.32}
        height={0.28}
        color="#1A1C23"
        glowColor="#DC2626"
        onPress={() => setPulseCount((c) => c + 1)}
      />
      <TactileKeycap
        position={[0, -0.74, 0.365]}
        width={0.38}
        height={0.34}
        color="#DC2626"
        onPress={() => setPulseCount((c) => c + 1)}
      />
      <TactileKeycap
        position={[0.44, -0.78, 0.365]}
        width={0.32}
        height={0.28}
        color="#1A1C23"
        glowColor="#34D399"
        onPress={() => setPulseCount((c) => c + 1)}
      />

      {/* Recessed Dot-Matrix LED counter `0 GC` */}
      <DotMatrixWindow
        position={[0, -1.16, 0.368]}
        width={0.82}
        height={0.28}
        text="0 GC"
        color="#F5F0E6"
        accentBar
      />
    </group>
  );
};

export const SentinelBlock3D: React.FC<{ active?: boolean }> = ({
  active = true,
}) => {
  return (
    <Canvas
      shadows
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.1, 5.2], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="w-full h-full"
    >
      <StudioRig tint="crimson" />
      <SentinelModel />
      <ContactShadows
        frames={1}
        position={[0.35, -1.85, 0]}
        opacity={0.55}
        scale={8}
        blur={2.4}
        far={4}
        color="#050000"
      />
    </Canvas>
  );
};
