import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import {
  createDotMatrixDisplayTexture,
  getSharedTexturePack,
} from './ProceduralMaterials';

/** Recessed thin physical glass pane giving real studio softbox reflections over OLED/LED screens */
export const GlassScreenOverlay: React.FC<{
  width: number;
  height: number;
  position: [number, number, number];
}> = ({ width, height, position }) => (
  <mesh position={position}>
    <planeGeometry args={[width, height]} />
    <meshPhysicalMaterial
      color="#E2E8F0"
      transparent
      opacity={0.16}
      roughness={0.06}
      metalness={0.1}
      clearcoat={1.0}
      clearcoatRoughness={0.05}
      reflectivity={0.9}
      depthWrite={false}
    />
  </mesh>
);

/** Slotted brushed-Netherite corner hex screw inside recessed dark countersunk well */
export const HexScrew: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => {
  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]} scale={scale}>
      <mesh>
        <cylinderGeometry args={[0.068, 0.068, 0.018, 16]} />
        <meshStandardMaterial color="#0A0B0F" roughness={0.78} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.01, 0]} castShadow>
        <cylinderGeometry args={[0.052, 0.055, 0.024, 6]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.24} metalness={0.92} />
      </mesh>
      {/* Slotted screwdriver groove */}
      <mesh position={[0, 0.0225, 0]} rotation={[0, 0.55, 0]}>
        <boxGeometry args={[0.068, 0.008, 0.014]} />
        <meshStandardMaterial color="#090A0E" roughness={0.9} metalness={0.15} />
      </mesh>
    </group>
  );
};

interface KnurledKnobProps {
  position: [number, number, number];
  radius?: number;
  height?: number;
  targetAngle: number;
  accentColor?: string;
  pointerFollow?: boolean;
}

/** Multi-part knurled Netherite rotary dial with base collar, ribbed barrel & engraved notch */
export const KnurledKnob: React.FC<KnurledKnobProps> = ({
  position,
  radius = 0.17,
  height = 0.14,
  targetAngle,
  accentColor = '#F5F0E6',
  pointerFollow = false,
}) => {
  const rotRef = useRef<THREE.Group>(null);
  const textures = useMemo(() => getSharedTexturePack(), []);

  useFrame((state, delta) => {
    if (!rotRef.current) return;
    const goal = pointerFollow ? targetAngle - state.pointer.x * 0.9 : targetAngle;
    rotRef.current.rotation.z = THREE.MathUtils.damp(
      rotRef.current.rotation.z,
      goal,
      7.5,
      delta
    );
  });

  return (
    <group position={position}>
      {/* Fixed chamfered mounting collar */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} castShadow>
        <cylinderGeometry args={[radius * 1.18, radius * 1.24, 0.028, 32]} />
        <meshStandardMaterial
          map={textures.netherite.map}
          bumpMap={textures.netherite.bumpMap}
          bumpScale={0.008}
          metalness={0.86}
          roughness={0.28}
        />
      </mesh>
      {/* Rotating knurled cylinder */}
      <group ref={rotRef} position={[0, 0, height * 0.5 + 0.02]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[radius, radius * 1.04, height, 40]} />
          <meshStandardMaterial
            color="#5A6070"
            metalness={0.88}
            roughness={0.28}
            bumpMap={textures.knurlBump}
            bumpScale={0.036}
          />
        </mesh>
        {/* Top recessed bevel cap */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, height * 0.49]}>
          <cylinderGeometry args={[radius * 0.82, radius * 0.94, 0.028, 32]} />
          <meshStandardMaterial
            map={textures.netherite.map}
            bumpMap={textures.netherite.bumpMap}
            bumpScale={0.008}
            metalness={0.85}
            roughness={0.26}
          />
        </mesh>
        {/* Engraved bright indicator notch */}
        <mesh position={[0, radius * 0.44, height * 0.5 + 0.016]}>
          <boxGeometry args={[radius * 0.16, radius * 0.62, 0.014]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor === '#DC2626' ? '#DC2626' : '#000000'}
            emissiveIntensity={accentColor === '#DC2626' ? 1.8 : 0}
            roughness={0.3}
          />
        </mesh>
      </group>
    </group>
  );
};

interface ChromeToggleSwitchProps {
  position: [number, number, number];
  active: boolean;
  onToggle?: () => void;
  scale?: number;
  ledColor?: string;
}

/** Authentic industrial/Redstone toggle lever with hex nut, metallic collar & glowing status LED */
export const ChromeToggleSwitch: React.FC<ChromeToggleSwitchProps> = ({
  position,
  active,
  onToggle,
  scale = 1,
  ledColor = '#EF4444',
}) => {
  const leverRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!leverRef.current) return;
    const goalX = active ? -0.58 : 0.58;
    leverRef.current.rotation.x = THREE.MathUtils.damp(
      leverRef.current.rotation.x,
      goalX,
      12,
      delta
    );
  });

  return (
    <group
      position={position}
      scale={scale}
      onClick={(e) => {
        if (!onToggle) return;
        e.stopPropagation();
        onToggle();
      }}
      onPointerOver={(e) => {
        if (!onToggle) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Glowing mini Redstone status LED bezel & dot */}
      <mesh position={[0, 0.25, 0.014]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.046, 0.052, 0.022, 16]} />
        <meshStandardMaterial color="#3F4452" metalness={0.88} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.25, 0.028]}>
        <sphereGeometry args={[0.032, 12, 12]} />
        <meshStandardMaterial
          color={active ? ledColor : '#27272A'}
          emissive={active ? ledColor : '#000000'}
          emissiveIntensity={active ? 2.6 : 0}
          roughness={0.2}
        />
      </mesh>

      {/* Recessed rubber boot & metallic hex nut washer */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.028]} castShadow>
        <cylinderGeometry args={[0.098, 0.106, 0.05, 6]} />
        <meshStandardMaterial
          color={hovered ? '#F1F5F9' : '#B4BCC9'}
          metalness={0.94}
          roughness={0.2}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.056]}>
        <cylinderGeometry args={[0.062, 0.07, 0.044, 16]} />
        <meshStandardMaterial color="#333742" metalness={0.84} roughness={0.32} />
      </mesh>
      {/* Angled machined chrome lever stem */}
      <group ref={leverRef} position={[0, 0, 0.064]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.15]} castShadow>
          <cylinderGeometry args={[0.032, 0.022, 0.3, 18]} />
          <meshStandardMaterial color="#E5E7EB" metalness={0.96} roughness={0.14} />
        </mesh>
        <mesh position={[0, 0, 0.3]} castShadow>
          <sphereGeometry args={[0.044, 16, 16]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.96} roughness={0.12} />
        </mesh>
      </group>
      {/* Generous invisible hitbox */}
      <mesh position={[0, 0.04, 0.15]} visible={false}>
        <boxGeometry args={[0.3, 0.62, 0.4]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
};

/** Glowing Redstone Torch/Lamp jewel in a beveled Netherite housing */
export const RedstoneJewel: React.FC<{
  position: [number, number, number];
  color?: string;
  scale?: number;
}> = ({ position, color = '#DC2626', scale = 1 }) => {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.emissiveIntensity =
      1.85 + Math.sin(state.clock.elapsedTime * 3.1) * 0.6;
  });

  return (
    <group position={position} scale={scale}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.078, 0.088, 0.036, 8]} />
        <meshStandardMaterial color="#646C7E" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, 0.034]} rotation={[Math.PI / 4, Math.PI / 4, 0]}>
        <octahedronGeometry args={[0.052, 0]} />
        <meshStandardMaterial
          ref={matRef}
          color={color}
          emissive={color}
          emissiveIntensity={2.0}
          roughness={0.16}
          metalness={0.2}
        />
      </mesh>
    </group>
  );
};

/** Deep beveled Netherite Dot-Matrix readout window with recessed glass reflection pane */
export const DotMatrixWindow: React.FC<{
  position: [number, number, number];
  width: number;
  height: number;
  text: string;
  color?: string;
  accentBar?: boolean;
}> = ({ position, width, height, text, color = '#F5F0E6', accentBar = false }) => {
  const tex = useMemo(
    () => createDotMatrixDisplayTexture(text, color, '#06070B', accentBar),
    [text, color, accentBar]
  );
  const textures = useMemo(() => getSharedTexturePack(), []);

  return (
    <group position={position}>
      <RoundedBox args={[width + 0.09, height + 0.09, 0.052]} radius={0.02} smoothness={2} castShadow>
        <meshStandardMaterial
          map={textures.netherite.map}
          bumpMap={textures.netherite.bumpMap}
          bumpScale={0.008}
          metalness={0.85}
          roughness={0.28}
        />
      </RoundedBox>
      <mesh position={[0, 0, 0.028]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <GlassScreenOverlay width={width} height={height} position={[0, 0, 0.036]} />
    </group>
  );
};

/** Sculpted stepped mechanical keycap sitting inside a dark switch housing */
export const TactileKeycap: React.FC<{
  position: [number, number, number];
  width?: number;
  height?: number;
  depth?: number;
  color?: string;
  glowColor?: string;
  legend?: string;
  onPress?: () => void;
}> = ({
  position,
  width = 0.28,
  height = 0.25,
  depth = 0.12,
  color = '#2B2F3B',
  glowColor,
  legend,
  onPress,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [pressed, setPressed] = useState(false);

  const legendTex = useMemo(() => {
    if (!legend) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 128);
    ctx.strokeStyle = 'rgba(245,240,230,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, 232, 104);
    ctx.fillStyle = '#FFF5E6';
    ctx.font = 'bold 42px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(legend, 128, 66);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }, [legend]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.z = THREE.MathUtils.damp(
      groupRef.current.position.z,
      pressed ? -0.052 : 0,
      20,
      delta
    );
  });

  return (
    <group position={position}>
      {/* Recessed dark switch well housing */}
      <RoundedBox
        args={[width + 0.07, height + 0.07, 0.044]}
        radius={0.018}
        smoothness={2}
        position={[0, 0, 0.006]}
      >
        <meshStandardMaterial color="#12141B" roughness={0.62} metalness={0.45} />
      </RoundedBox>
      {glowColor && (
        <mesh position={[0, -height * 0.56, 0.022]}>
          <boxGeometry args={[width * 0.72, 0.02, 0.018]} />
          <meshStandardMaterial
            color={glowColor}
            emissive={glowColor}
            emissiveIntensity={2.0}
          />
        </mesh>
      )}
      <group
        ref={groupRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          setPressed(true);
          onPress?.();
        }}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => {
          setPressed(false);
          document.body.style.cursor = 'auto';
        }}
        onPointerOver={() => {
          if (onPress) document.body.style.cursor = 'pointer';
        }}
      >
        <RoundedBox
          args={[width, height, depth]}
          radius={0.026}
          smoothness={2}
          position={[0, 0, depth * 0.48 + 0.01]}
          castShadow
        >
          <meshStandardMaterial
            color={color}
            roughness={color === '#DC2626' ? 0.34 : 0.46}
            metalness={color === '#DC2626' ? 0.14 : 0.32}
          />
        </RoundedBox>
        <RoundedBox
          args={[width * 0.76, height * 0.74, 0.026]}
          radius={0.016}
          smoothness={2}
          position={[0, 0, depth * 0.96 + 0.01]}
        >
          <meshStandardMaterial
            color={color === '#DC2626' ? '#EF4444' : '#3E4454'}
            roughness={0.38}
            metalness={0.22}
          />
        </RoundedBox>
        {legendTex && (
          <mesh position={[0, 0, depth * 1.11 + 0.012]}>
            <planeGeometry args={[width * 0.72, height * 0.46]} />
            <meshBasicMaterial map={legendTex} transparent toneMapped={false} />
          </mesh>
        )}
      </group>
    </group>
  );
};
