import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { StudioRig } from './StudioRig';
import {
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
import { SCREEN_H, SCREEN_W, drawSentinelScreen } from './PixelScreenRenderer';

interface SentinelBlock3DProps {
  active?: boolean;
  locked?: boolean;
  flagCount?: number;
  onScanPress?: () => void;
}

const SentinelModel: React.FC<{
  locked: boolean;
  flagCount: number;
  onScanPress?: () => void;
}> = ({ locked, flagCount, onScanPress }) => {
  const unitRef = useRef<THREE.Group>(null);
  const lastDrawRef = useRef(0);
  const [pulseCount, setPulseCount] = useState(0);
  const { size } = useThree();
  const textures = useMemo(() => getSharedTexturePack(), []);

  const oled = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const ctx = canvas.getContext('2d')!;
    drawSentinelScreen(ctx, 0, 0, 0, false, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return { ctx, tex };
  }, []);

  // Transparent laser-etched silkscreen decal sitting over the real pixel Blackstone faceplate
  const decalTex = useMemo(
    () =>
      createFaceplateLabelTexture(512, 768, (ctx, w, h) => {
        ctx.strokeStyle = 'rgba(245,240,230,0.22)';
        ctx.lineWidth = 3;
        ctx.strokeRect(20, 20, w - 40, h - 40);

        ctx.fillStyle = '#F5F0E6';
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('VNIAC // OBSERVER-01', 38, 56);
        ctx.fillStyle = '#EF4444';
        ctx.textAlign = 'right';
        ctx.fillText('v2.2.0', w - 38, 56);

        const drawDialScale = (cx: number, cy: number, label: string) => {
          ctx.strokeStyle = 'rgba(245,240,230,0.52)';
          ctx.lineWidth = 2.5;
          for (let i = 0; i <= 10; i++) {
            const ang = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * 58, cy + Math.sin(ang) * 58);
            ctx.lineTo(cx + Math.cos(ang) * 70, cy + Math.sin(ang) * 70);
            ctx.stroke();
          }
          ctx.fillStyle = '#F5F0E6';
          ctx.font = 'bold 20px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, cx, cy + 92);
        };

        drawDialScale(156, 386, 'SENS');
        drawDialScale(356, 386, 'SPRT');

        ctx.fillStyle = 'rgba(245,240,230,0.72)';
        ctx.font = 'bold 14px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('RUST / JNI  •  64-TICK  •  ZERO-GC', w / 2, h - 38);
      }),
    []
  );

  useEffect(() => {
    drawSentinelScreen(oled.ctx, performance.now() / 1000, 0, 0, locked, flagCount);
    oled.tex.needsUpdate = true;
  }, [locked, flagCount, oled]);

  useEffect(() => {
    return () => {
      oled.tex.dispose();
      decalTex.dispose();
    };
  }, [oled, decalTex]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (t - lastDrawRef.current > 0.033) {
      lastDrawRef.current = t;
      drawSentinelScreen(oled.ctx, t, state.pointer.x, state.pointer.y, locked, flagCount);
      oled.tex.needsUpdate = true;
    }

    if (unitRef.current) {
      const isMobile = size.width < 768;
      const mobileShift = isMobile ? 0 : 0.48;
      const targetRotY = -0.28 + state.pointer.x * 0.24;
      const targetRotX = 0.05 - state.pointer.y * 0.14;
      const targetY =
        (isMobile ? 0.72 : 0.14) + Math.sin(t * 1.15) * 0.032;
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

  const responsiveScale = size.width < 640 ? 0.38 : size.width < 1024 ? 0.78 : 0.94;

  return (
    <group ref={unitRef} scale={responsiveScale}>
      {/* Chiseled Obsidian pixel-art outer monolith */}
      <RoundedBox args={[2.14, 3.1, 0.76]} radius={0.09} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial
          map={textures.obsidian.map}
          bumpMap={textures.obsidian.bumpMap}
          bumpScale={0.035}
          roughnessMap={textures.obsidian.roughnessMap}
          metalness={0.34}
          roughness={0.62}
        />
      </RoundedBox>

      {/* Stepped Brushed Netherite corner armor guards (Minecraft Command-Block DNA) */}
      {[
        [-1.0, 1.48],
        [1.0, 1.48],
        [-1.0, -1.48],
        [1.0, -1.48],
      ].map(([cx, cy], idx) => (
        <group key={idx} position={[cx, cy, 0]}>
          <RoundedBox args={[0.3, 0.3, 0.82]} radius={0.024} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial
              map={textures.netherite.map}
              bumpMap={textures.netherite.bumpMap}
              bumpScale={0.018}
              roughnessMap={textures.netherite.roughnessMap}
              metalness={0.88}
              roughness={0.26}
            />
          </RoundedBox>
          {/* Glowing Redstone corner rune notch */}
          <mesh position={[cx > 0 ? -0.02 : 0.02, cy > 0 ? -0.02 : 0.02, 0.414]}>
            <boxGeometry args={[0.075, 0.075, 0.012]} />
            <meshStandardMaterial
              color="#DC2626"
              emissive="#DC2626"
              emissiveIntensity={1.8}
            />
          </mesh>
        </group>
      ))}

      {/* Recessed Redstone waist channel around monolith */}
      <mesh position={[0, -0.46, 0]}>
        <boxGeometry args={[2.17, 0.044, 0.78]} />
        <meshStandardMaterial
          color="#DC2626"
          emissive="#DC2626"
          emissiveIntensity={1.8}
          roughness={0.3}
        />
      </mesh>

      {/* Brushed side cooling ribs */}
      {[-0.25, -0.05, 0.15, 0.35, 0.55, 0.75].map((vy, i) => (
        <group key={i}>
          <mesh position={[-1.08, vy, 0]} castShadow>
            <boxGeometry args={[0.05, 0.07, 0.46]} />
            <meshStandardMaterial color="#4A4E5D" metalness={0.88} roughness={0.26} />
          </mesh>
          <mesh position={[1.08, vy, 0]} castShadow>
            <boxGeometry args={[0.05, 0.07, 0.46]} />
            <meshStandardMaterial color="#4A4E5D" metalness={0.88} roughness={0.26} />
          </mesh>
        </group>
      ))}

      {/* Recessed Polished Blackstone inner faceplate */}
      <RoundedBox args={[1.92, 2.86, 0.04]} radius={0.03} smoothness={2} position={[0, 0, 0.382]} receiveShadow>
        <meshStandardMaterial
          map={textures.blackstone.map}
          bumpMap={textures.blackstone.bumpMap}
          bumpScale={0.025}
          roughnessMap={textures.blackstone.roughnessMap}
          metalness={0.42}
          roughness={0.58}
        />
      </RoundedBox>
      {/* Laser-etched silkscreen decal sitting just above stone */}
      <mesh position={[0, 0, 0.405]}>
        <planeGeometry args={[1.88, 2.82]} />
        <meshStandardMaterial map={decalTex} transparent roughness={0.4} metalness={0.15} />
      </mesh>

      {/* 4 slotted corner Netherite hex screws */}
      <HexScrew position={[-0.84, 1.32, 0.406]} />
      <HexScrew position={[0.84, 1.32, 0.406]} />
      <HexScrew position={[-0.84, -1.32, 0.406]} />
      <HexScrew position={[0.84, -1.32, 0.406]} />

      {/* Deep recessed Netherite bezel + real glass OLED cavity */}
      <group position={[0, 0.68, 0.41]}>
        <RoundedBox args={[1.7, 1.02, 0.095]} radius={0.04} smoothness={2} castShadow>
          <meshStandardMaterial
            map={textures.netherite.map}
            bumpMap={textures.netherite.bumpMap}
            bumpScale={0.015}
            metalness={0.88}
            roughness={0.26}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[1.52, 0.855]} />
          <meshBasicMaterial map={oled.tex} toneMapped={false} />
        </mesh>
        <GlassScreenOverlay width={1.52} height={0.855} position={[0, 0, 0.058]} />
      </group>

      {/* 2 knurled Netherite dials (`SENS`, `SPRT`) */}
      <KnurledKnob
        position={[-0.38, -0.02, 0.408]}
        radius={0.195}
        height={0.15}
        targetAngle={0.45 + pulseCount * 0.3}
        accentColor="#F5F0E6"
        pointerFollow
      />
      <KnurledKnob
        position={[0.38, -0.02, 0.408]}
        radius={0.195}
        height={0.15}
        targetAngle={-0.35 - pulseCount * 0.25}
        accentColor="#DC2626"
        pointerFollow
      />

      {/* Glowing Redstone Torch/Lamp jewel */}
      <RedstoneJewel position={[0, 0.08, 0.412]} scale={1.05} />

      {/* Pixel-grid bezel housing 3 tactile Stone/Crimson command buttons */}
      <RoundedBox args={[1.48, 0.54, 0.04]} radius={0.03} smoothness={2} position={[0, -0.76, 0.405]}>
        <meshStandardMaterial
          map={textures.netherite.map}
          metalness={0.84}
          roughness={0.32}
        />
      </RoundedBox>
      <TactileKeycap
        position={[-0.46, -0.76, 0.422]}
        width={0.32}
        height={0.28}
        color="#4B5263"
        glowColor="#DC2626"
        onPress={() => setPulseCount((c) => c + 1)}
      />
      <TactileKeycap
        position={[0, -0.74, 0.422]}
        width={0.38}
        height={0.34}
        color="#DC2626"
        legend="SCAN"
        onPress={() => {
          setPulseCount((c) => c + 1);
          onScanPress?.();
        }}
      />
      <TactileKeycap
        position={[0.46, -0.76, 0.422]}
        width={0.32}
        height={0.28}
        color="#4B5263"
        glowColor="#34D399"
        onPress={() => setPulseCount((c) => c + 1)}
      />

      {/* Recessed Dot-Matrix LED counter `0 GC` with glass pane */}
      <DotMatrixWindow
        position={[0, -1.19, 0.415]}
        width={0.84}
        height={0.28}
        text={locked ? `F-${String(flagCount).padStart(2, '0')}` : '0 GC'}
        color={locked ? '#EF4444' : '#F5F0E6'}
        accentBar
      />
    </group>
  );
};

export const SentinelBlock3D: React.FC<SentinelBlock3DProps> = ({
  active = true,
  locked = false,
  flagCount = 0,
  onScanPress,
}) => {
  return (
    <Canvas
      shadows="percentage"
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: [0, 0.14, 5.75], fov: 36 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
        powerPreference: 'high-performance',
      }}
      className="w-full h-full"
    >
      <StudioRig tint="crimson" />
      <SentinelModel locked={locked} flagCount={flagCount} onScanPress={onScanPress} />
      <ContactShadows
        frames={1}
        position={[0.35, -1.9, 0]}
        opacity={0.62}
        scale={9}
        blur={2.4}
        far={4.5}
        color="#050000"
      />
    </Canvas>
  );
};
