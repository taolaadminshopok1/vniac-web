import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { StudioRig } from './StudioRig';
import {
  DotMatrixWindow,
  GlassScreenOverlay,
  HexScrew,
  RedstoneJewel,
  TactileKeycap,
} from './HardwareParts';
import {
  createFaceplateLabelTexture,
  createReceiptTexture,
  getSharedTexturePack,
} from './ProceduralMaterials';
import { SCREEN_H, SCREEN_W, drawPrinterScreen } from './PixelScreenRenderer';

interface TelemetryPrinter3DProps {
  printTrigger: number;
  onPrint: () => void;
}

const PrinterModel: React.FC<TelemetryPrinter3DProps> = ({
  printTrigger,
  onPrint,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const receiptRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0.18);
  const lastTriggerRef = useRef(0);
  const printStartRef = useRef(0);
  const lastDrawRef = useRef(0);
  const { size } = useThree();
  const textures = useMemo(() => getSharedTexturePack(), []);

  const receiptTex = useMemo(() => createReceiptTexture(), []);

  const oled = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const ctx = canvas.getContext('2d')!;
    drawPrinterScreen(ctx, 0, false, 0.35);
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return { ctx, tex };
  }, []);

  const decalTex = useMemo(
    () =>
      createFaceplateLabelTexture(640, 440, (ctx, w, h) => {
        ctx.strokeStyle = 'rgba(245,240,230,0.28)';
        ctx.lineWidth = 3;
        ctx.strokeRect(18, 18, w - 36, h - 36);

        ctx.fillStyle = '#ECFDF5';
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('VNIAC // THERMAL RECORDER', 36, 48);

        ctx.fillStyle = '#6EE7B7';
        ctx.textAlign = 'right';
        ctx.fillText('CSV / 64T', w - 36, 48);

        ctx.fillStyle = '#F5F0E6';
        ctx.font = 'bold 16px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('READY', 524, 182);

        ctx.fillStyle = '#FCA5A5';
        ctx.font = 'bold 14px "JetBrains Mono", monospace';
        ctx.fillText('PRINT LOG', 520, 384);

        ctx.fillStyle = 'rgba(236,253,245,0.68)';
        ctx.font = 'bold 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('PACKET-FIRST • DISCORD WEBHOOK • /vniac record', 36, h - 34);
      }),
    []
  );

  useEffect(() => {
    if (printTrigger > lastTriggerRef.current) {
      lastTriggerRef.current = printTrigger;
      printStartRef.current = performance.now() / 1000;
      progressRef.current = 0.08;
    }
  }, [printTrigger]);

  useEffect(() => {
    return () => {
      receiptTex.dispose();
      oled.tex.dispose();
      decalTex.dispose();
    };
  }, [receiptTex, oled, decalTex]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const now = performance.now() / 1000;
    const elapsedPrint = printTrigger > 0 ? now - printStartRef.current : 10;
    const isPrinting = printTrigger > 0 && elapsedPrint < 1.15;
    const targetProgress = printTrigger > 0 ? 1.0 : 0.42;

    progressRef.current = THREE.MathUtils.damp(
      progressRef.current,
      targetProgress,
      isPrinting ? 3.2 : 1.5,
      delta
    );

    if (receiptRef.current) {
      // Slide white serrated receipt smoothly upward out of top printer slot
      const visibleY = 0.25 + progressRef.current * 1.18;
      receiptRef.current.position.y = THREE.MathUtils.damp(
        receiptRef.current.position.y,
        visibleY,
        4.2,
        delta
      );
      receiptRef.current.rotation.x = THREE.MathUtils.damp(
        receiptRef.current.rotation.x,
        -0.12 - progressRef.current * 0.06,
        3.5,
        delta
      );
    }

    if (t - lastDrawRef.current > 0.04) {
      lastDrawRef.current = t;
      drawPrinterScreen(oled.ctx, t, isPrinting, Math.min(1, elapsedPrint / 0.95));
      oled.tex.needsUpdate = true;
    }

    if (groupRef.current) {
      const isNarrow = size.width < 768;
      const scaleTarget = size.width < 640 ? 0.56 : size.width < 1024 ? 0.78 : 0.9;
      groupRef.current.scale.setScalar(scaleTarget);
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        (isNarrow ? 0.02 : -0.18) + Math.sin(t * 1.0) * 0.025,
        4,
        delta
      );
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        -0.22 + state.pointer.x * 0.16,
        4,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        0.06 - state.pointer.y * 0.08,
        4,
        delta
      );
    }
  });

  return (
    <group ref={groupRef}>
      {/* Animated serrated white thermal paper receipt rising out of top slot */}
      <mesh
        ref={receiptRef}
        position={[-0.36, 0.75, -0.06]}
        castShadow
        receiveShadow
      >
        <planeGeometry args={[1.42, 2.12]} />
        <meshStandardMaterial
          map={receiptTex}
          transparent
          alphaTest={0.2}
          roughness={0.86}
          metalness={0.0}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Main chunky retro Emerald-Green & Obsidian printer housing */}
      <RoundedBox args={[3.16, 1.98, 1.38]} radius={0.1} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial
          map={textures.emerald.map}
          bumpMap={textures.emerald.bumpMap}
          bumpScale={0.032}
          roughnessMap={textures.emerald.roughnessMap}
          metalness={0.32}
          roughness={0.52}
        />
      </RoundedBox>

      {/* Obsidian top feed collar & recessed paper exit slot */}
      <RoundedBox
        args={[2.1, 0.18, 0.48]}
        radius={0.04}
        smoothness={2}
        position={[-0.36, 1.02, -0.04]}
        castShadow
      >
        <meshStandardMaterial
          map={textures.obsidian.map}
          bumpMap={textures.obsidian.bumpMap}
          bumpScale={0.025}
          metalness={0.42}
          roughness={0.5}
        />
      </RoundedBox>
      <mesh position={[-0.36, 1.11, -0.05]}>
        <boxGeometry args={[1.64, 0.04, 0.12]} />
        <meshStandardMaterial color="#020504" roughness={0.95} />
      </mesh>

      {/* Brushed Netherite side guard rails */}
      {[-1.58, 1.58].map((rx, i) => (
        <RoundedBox
          key={i}
          args={[0.16, 1.84, 1.24]}
          radius={0.04}
          smoothness={2}
          position={[rx, 0, 0]}
          castShadow
        >
          <meshStandardMaterial
            map={textures.netherite.map}
            bumpMap={textures.netherite.bumpMap}
            bumpScale={0.018}
            metalness={0.86}
            roughness={0.28}
          />
        </RoundedBox>
      ))}

      {/* Recessed Obsidian front faceplate */}
      <RoundedBox
        args={[2.9, 1.72, 0.06]}
        radius={0.05}
        smoothness={2}
        position={[0, 0, 0.68]}
        receiveShadow
      >
        <meshStandardMaterial
          map={textures.blackstone.map}
          bumpMap={textures.blackstone.bumpMap}
          bumpScale={0.024}
          metalness={0.4}
          roughness={0.54}
        />
      </RoundedBox>
      <mesh position={[0, 0, 0.716]}>
        <planeGeometry args={[2.82, 1.66]} />
        <meshStandardMaterial
          map={decalTex}
          emissive="#ECFDF5"
          emissiveMap={decalTex}
          emissiveIntensity={0.28}
          transparent
        />
      </mesh>

      <HexScrew position={[-1.3, 0.72, 0.718]} scale={0.86} />
      <HexScrew position={[1.3, 0.72, 0.718]} scale={0.86} />
      <HexScrew position={[-1.3, -0.72, 0.718]} scale={0.86} />
      <HexScrew position={[1.3, -0.72, 0.718]} scale={0.86} />

      {/* Recessed Glass Pixel OLED Screen */}
      <group position={[-0.36, 0.14, 0.725]}>
        <RoundedBox args={[1.76, 1.06, 0.075]} radius={0.036} smoothness={2} castShadow>
          <meshStandardMaterial
            map={textures.netherite.map}
            metalness={0.88}
            roughness={0.26}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[1.6, 0.9]} />
          <meshBasicMaterial map={oled.tex} toneMapped={false} />
        </mesh>
        <GlassScreenOverlay width={1.6} height={0.9} position={[0, 0, 0.048]} />
      </group>

      {/* Speaker grill slats under OLED */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[-1.02 + i * 0.145, -0.58, 0.718]}>
          <boxGeometry args={[0.075, 0.16, 0.022]} />
          <meshStandardMaterial color="#020806" roughness={0.95} />
        </mesh>
      ))}

      {/* Glowing emerald READY jewel LED */}
      <RedstoneJewel position={[0.92, 0.34, 0.725]} color="#10B981" scale={1.15} />

      {/* Mini Dot-Matrix `CSV` badge */}
      <DotMatrixWindow
        position={[0.92, 0.0, 0.725]}
        width={0.68}
        height={0.24}
        text="CSV"
        color="#34D399"
      />

      {/* Big tactile Crimson PRINT mechanical keycap */}
      <TactileKeycap
        position={[0.92, -0.44, 0.726]}
        width={0.72}
        height={0.42}
        depth={0.14}
        color="#DC2626"
        glowColor="#10B981"
        legend="PRINT"
        onPress={onPrint}
      />
    </group>
  );
};

export const TelemetryPrinter3D: React.FC<TelemetryPrinter3DProps> = (props) => {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [0.35, 0.52, 5.65], fov: 36 }}
      gl={{
        antialias: true,
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
        powerPreference: 'high-performance',
      }}
      className="w-full h-full"
    >
      <StudioRig tint="emerald" />
      <PrinterModel {...props} />
      <ContactShadows
        frames={1}
        position={[0, -1.35, 0]}
        opacity={0.58}
        scale={9}
        blur={2.5}
        far={4.5}
        color="#011710"
      />
    </Canvas>
  );
};
