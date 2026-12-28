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
import { SCREEN_H, SCREEN_W, drawDevConsoleScreen } from './PixelScreenRenderer';

interface DevConsole3DProps {
  cartridge: 'java' | 'rust';
  snippetIdx: number;
  onSelectCartridge: (cart: 'java' | 'rust') => void;
  onCycleSnippet: () => void;
  onMascotClick: () => void;
}

const DevConsoleModel: React.FC<DevConsole3DProps> = ({
  cartridge,
  snippetIdx,
  onSelectCartridge,
  onCycleSnippet,
  onMascotClick,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const cartJavaRef = useRef<THREE.Group>(null);
  const cartRustRef = useRef<THREE.Group>(null);
  const mascotRef = useRef<THREE.Group>(null);
  const hopRef = useRef(0);
  const lastDrawRef = useRef(0);
  const [speedTicks, setSpeedTicks] = useState(0);
  const { size } = useThree();
  const textures = useMemo(() => getSharedTexturePack(), []);

  const oled = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const ctx = canvas.getContext('2d')!;
    drawDevConsoleScreen(ctx, 0, 'java', 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return { ctx, tex };
  }, []);

  const javaLabel = useMemo(
    () =>
      createFaceplateLabelTexture(256, 160, (ctx, w, h) => {
        ctx.fillStyle = '#0F1118';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 6;
        ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = '#F5F0E6';
        ctx.font = 'bold 34px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('JAVA 21', w / 2, 68);
        ctx.fillStyle = '#FBBF24';
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.fillText('vn.vniac.api', w / 2, 114);
      }),
    []
  );

  const rustLabel = useMemo(
    () =>
      createFaceplateLabelTexture(256, 160, (ctx, w, h) => {
        ctx.fillStyle = '#0F2552';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#D97E3C';
        ctx.lineWidth = 6;
        ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = '#F5F0E6';
        ctx.font = 'bold 36px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('RUST', w / 2, 68);
        ctx.fillStyle = '#FB923C';
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.fillText('#![no_std]', w / 2, 114);
      }),
    []
  );

  const decalTex = useMemo(
    () =>
      createFaceplateLabelTexture(920, 560, (ctx, w, h) => {
        ctx.strokeStyle = 'rgba(10,10,12,0.2)';
        ctx.lineWidth = 3;
        ctx.strokeRect(18, 18, w - 36, h - 36);
        ctx.fillStyle = '#18181B';
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('VNIAC // DEV MICRO-CONSOLE', 38, 48);
        ctx.fillStyle = '#B91C1C';
        ctx.textAlign = 'right';
        ctx.fillText('EXTEND & EMBED', w - 38, 48);
        ctx.fillStyle = '#27272A';
        ctx.font = 'bold 16px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SPEED', 738, 224);
        ctx.fillText('TESTS PASS', 738, 356);
        ctx.fillStyle = '#52525B';
        ctx.font = 'bold 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('CLICK CARTRIDGE OR ENTER TO CYCLE', 38, h - 30);
      }),
    []
  );

  useEffect(() => {
    drawDevConsoleScreen(oled.ctx, performance.now() / 1000, cartridge, snippetIdx);
    oled.tex.needsUpdate = true;
  }, [cartridge, snippetIdx, oled]);

  useEffect(() => {
    return () => {
      oled.tex.dispose();
      javaLabel.dispose();
      rustLabel.dispose();
      decalTex.dispose();
    };
  }, [oled, javaLabel, rustLabel, decalTex]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (t - lastDrawRef.current > 0.045) {
      lastDrawRef.current = t;
      drawDevConsoleScreen(oled.ctx, t, cartridge, snippetIdx);
      oled.tex.needsUpdate = true;
    }

    // Plugged-in cartridge sits lower; standby pops slightly higher
    if (cartJavaRef.current) {
      cartJavaRef.current.position.y = THREE.MathUtils.damp(
        cartJavaRef.current.position.y,
        cartridge === 'java' ? 1.24 : 1.5,
        8,
        delta
      );
    }
    if (cartRustRef.current) {
      cartRustRef.current.position.y = THREE.MathUtils.damp(
        cartRustRef.current.position.y,
        cartridge === 'rust' ? 1.24 : 1.5,
        8,
        delta
      );
    }

    // Playful voxel mascot hop
    if (mascotRef.current) {
      hopRef.current = THREE.MathUtils.damp(hopRef.current, 0, 8, delta);
      mascotRef.current.position.y =
        1.26 + hopRef.current * 0.28 + Math.abs(Math.sin(t * 2.2)) * 0.03;
      mascotRef.current.rotation.y = Math.sin(t * 1.4) * 0.2 + state.pointer.x * 0.22;
    }

    if (groupRef.current) {
      const isNarrow = size.width < 768;
      const scaleTarget = size.width < 640 ? 0.44 : size.width < 1024 ? 0.72 : 0.86;
      groupRef.current.scale.setScalar(scaleTarget);
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        (isNarrow ? 0.05 : -0.18) + Math.sin(t * 0.9) * 0.02,
        4,
        delta
      );
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        -0.18 + state.pointer.x * 0.14,
        4,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        0.06 - state.pointer.y * 0.06,
        4,
        delta
      );
    }
  });

  return (
    <group ref={groupRef}>
      {/* Top Pluggable Cartridge 1: Obsidian / Silver `JAVA 21 / vn.vniac.api` */}
      <group
        ref={cartJavaRef}
        position={[-1.08, 1.24, -0.06]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectCartridge('java');
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <RoundedBox args={[1.18, 0.92, 0.34]} radius={0.04} smoothness={2} castShadow>
          <meshStandardMaterial
            map={textures.obsidian.map}
            bumpMap={textures.obsidian.bumpMap}
            bumpScale={0.024}
            metalness={0.55}
            roughness={0.36}
          />
        </RoundedBox>
        <mesh position={[0, 0.08, 0.174]}>
          <planeGeometry args={[1.02, 0.62]} />
          <meshBasicMaterial map={javaLabel} toneMapped={false} />
        </mesh>
      </group>

      {/* Top Pluggable Cartridge 2: Cobalt / Copper `RUST / #![no_std]` */}
      <group
        ref={cartRustRef}
        position={[1.08, 1.5, -0.06]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectCartridge('rust');
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <RoundedBox args={[1.18, 0.92, 0.34]} radius={0.04} smoothness={2} castShadow>
          <meshStandardMaterial
            map={textures.copper.map}
            bumpMap={textures.copper.bumpMap}
            bumpScale={0.024}
            metalness={0.78}
            roughness={0.28}
          />
        </RoundedBox>
        <mesh position={[0, 0.08, 0.174]}>
          <planeGeometry args={[1.02, 0.62]} />
          <meshBasicMaterial map={rustLabel} toneMapped={false} />
        </mesh>
      </group>

      {/* Clickable 3D Voxel Pixel Shield-Golem Mascot perched between cartridges */}
      <group
        ref={mascotRef}
        position={[0, 1.26, 0.08]}
        onClick={(e) => {
          e.stopPropagation();
          hopRef.current = 1.0;
          onMascotClick();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Obsidian helmet block */}
        <mesh castShadow>
          <boxGeometry args={[0.52, 0.44, 0.44]} />
          <meshStandardMaterial color="#181920" roughness={0.45} metalness={0.4} />
        </mesh>
        {/* Warm cream face */}
        <mesh position={[0, -0.02, 0.225]}>
          <boxGeometry args={[0.38, 0.26, 0.02]} />
          <meshStandardMaterial color="#F5F0E6" roughness={0.5} />
        </mesh>
        {/* Glowing crimson eyes */}
        <mesh position={[-0.1, 0.02, 0.24]}>
          <boxGeometry args={[0.09, 0.09, 0.02]} />
          <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={2.1} />
        </mesh>
        <mesh position={[0.1, 0.02, 0.24]}>
          <boxGeometry args={[0.09, 0.09, 0.02]} />
          <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={2.1} />
        </mesh>
        {/* Top antenna jewel */}
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[0.09, 0.14, 0.09]} />
          <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={1.8} />
        </mesh>
      </group>

      {/* Main Warm Sandstone & Matte Obsidian Microcomputer Chassis */}
      <RoundedBox args={[3.92, 2.38, 0.96]} radius={0.1} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial
          map={textures.sandstone.map}
          bumpMap={textures.sandstone.bumpMap}
          bumpScale={0.024}
          roughnessMap={textures.sandstone.roughnessMap}
          metalness={0.12}
          roughness={0.62}
        />
      </RoundedBox>

      {/* Obsidian bottom base plinth */}
      <RoundedBox args={[4.02, 0.24, 1.04]} radius={0.04} smoothness={2} position={[0, -1.14, 0]} castShadow>
        <meshStandardMaterial
          map={textures.obsidian.map}
          bumpMap={textures.obsidian.bumpMap}
          bumpScale={0.02}
          metalness={0.5}
          roughness={0.44}
        />
      </RoundedBox>

      {/* Silkscreen overlay decal */}
      <mesh position={[0, 0.02, 0.484]}>
        <planeGeometry args={[3.72, 2.22]} />
        <meshStandardMaterial map={decalTex} transparent roughness={0.45} />
      </mesh>

      <HexScrew position={[-1.76, 0.98, 0.486]} scale={0.85} />
      <HexScrew position={[1.76, 0.98, 0.486]} scale={0.85} />
      <HexScrew position={[-1.76, -0.92, 0.486]} scale={0.85} />
      <HexScrew position={[1.76, -0.92, 0.486]} scale={0.85} />

      {/* Dark recessed Glass OLED Screen showing live Java / Rust code */}
      <group position={[-0.46, 0.34, 0.49]}>
        <RoundedBox args={[2.32, 1.34, 0.08]} radius={0.04} smoothness={2} castShadow>
          <meshStandardMaterial
            map={textures.obsidian.map}
            metalness={0.65}
            roughness={0.34}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.044]}>
          <planeGeometry args={[2.16, 1.215]} />
          <meshBasicMaterial map={oled.tex} toneMapped={false} />
        </mesh>
        <GlassScreenOverlay width={2.16} height={1.215} position={[0, 0, 0.052]} />
      </group>

      {/* Right side: RUN LED, SPEED knob & `123` Dot-Matrix TESTS PASS counter */}
      <RedstoneJewel
        position={[1.22, 0.78, 0.495]}
        color={cartridge === 'java' ? '#F59E0B' : '#38BDF8'}
        scale={1.08}
      />
      <KnurledKnob
        position={[1.22, 0.36, 0.488]}
        radius={0.18}
        height={0.14}
        targetAngle={0.4 + speedTicks * 0.65}
        accentColor="#DC2626"
      />
      <DotMatrixWindow
        position={[1.22, -0.14, 0.494]}
        width={0.78}
        height={0.28}
        text="123"
        color="#22C55E"
        accentBar
      />

      {/* Tactile mechanical keyboard grid (2x5 mini keys) */}
      {[0, 1].map((row) =>
        [0, 1, 2, 3, 4].map((col) => (
          <TactileKeycap
            key={`${row}-${col}`}
            position={[-1.44 + col * 0.42, -0.52 - row * 0.34, 0.492]}
            width={0.34}
            height={0.24}
            depth={0.095}
            color={(row + col) % 3 === 0 ? '#373C4A' : '#1E2028'}
            onPress={() => {
              setSpeedTicks((s) => s + 1);
              onCycleSnippet();
            }}
          />
        ))
      )}

      {/* Big Crimson `ENTER` Keycap */}
      <TactileKeycap
        position={[1.22, -0.68, 0.496]}
        width={0.86}
        height={0.44}
        depth={0.14}
        color="#DC2626"
        glowColor={cartridge === 'java' ? '#F59E0B' : '#38BDF8'}
        legend="ENTER"
        onPress={onCycleSnippet}
      />
    </group>
  );
};

export const DevConsole3D: React.FC<DevConsole3DProps> = (props) => {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [0.25, 0.46, 5.95], fov: 36 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
        powerPreference: 'high-performance',
      }}
      className="w-full h-full"
    >
      <StudioRig tint="sandstone" />
      <DevConsoleModel {...props} />
      <ContactShadows
        frames={1}
        position={[0, -1.5, 0]}
        opacity={0.56}
        scale={10}
        blur={2.5}
        far={4.5}
        color="#1A0505"
      />
    </Canvas>
  );
};
