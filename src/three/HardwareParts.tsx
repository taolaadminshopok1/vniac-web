import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import {
  createDotMatrixDisplayTexture,
  getSharedTexturePack,
} from './ProceduralMaterials';

export const HexScrew: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => {
  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]} scale={scale}>
      {/* Countersunk dark socket */}
      <mesh>
        <cylinderGeometry args={[0.056, 0.056, 0.016, 16]} />
        <meshStandardMaterial color="#050507" roughness={0.7} metalness={0.5} />
      </mesh>
      {/* Brushed titanium screw head */}
      <mesh position={[0, 0.008, 0]}>
        <cylinderGeometry args={[0.044, 0.046, 0.02, 16]} />
        <meshStandardMaterial color="#7C828D" roughness={0.28} metalness={0.9} />
      </mesh>
      {/* Recessed dark hex slot */}
      <mesh position={[0, 0.0185, 0]}>
        <cylinderGeometry args={[0.021, 0.021, 0.008, 6]} />
        <meshStandardMaterial color="#090A0D" roughness={0.9} metalness={0.2} />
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

export const KnurledKnob: React.FC<KnurledKnobProps> = ({
  position,
  radius = 0.16,
  height = 0.13,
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
      {/* Fixed base collar ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.01]}>
        <cylinderGeometry args={[radius * 1.16, radius * 1.2, 0.026, 32]} />
        <meshStandardMaterial color="#181A20" metalness={0.65} roughness={0.45} />
      </mesh>
      {/* Rotating machined knurled body */}
      <group ref={rotRef} position={[0, 0, height * 0.5 + 0.016]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[radius, radius * 1.03, height, 36]} />
          <meshStandardMaterial
            color="#262933"
            metalness={0.86}
            roughness={0.34}
            bumpMap={textures.knurlBump}
            bumpScale={0.028}
          />
        </mesh>
        {/* Top chamfered anodized cap */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, height * 0.48]}>
          <cylinderGeometry args={[radius * 0.86, radius * 0.94, 0.024, 32]} />
          <meshStandardMaterial
            color="#111319"
            metalness={0.78}
            roughness={0.28}
            bumpMap={textures.grainBump}
            bumpScale={0.004}
          />
        </mesh>
        {/* Engraved tick line indicator */}
        <mesh position={[0, radius * 0.46, height * 0.5 + 0.012]}>
          <boxGeometry args={[radius * 0.14, radius * 0.56, 0.012]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor === '#DC2626' ? '#DC2626' : '#000000'}
            emissiveIntensity={accentColor === '#DC2626' ? 0.65 : 0}
            roughness={0.4}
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

export const ChromeToggleSwitch: React.FC<ChromeToggleSwitchProps> = ({
  position,
  active,
  onToggle,
  scale = 1,
  ledColor = '#DC2626',
}) => {
  const leverRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!leverRef.current) return;
    const goalX = active ? -0.56 : 0.56;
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
      {/* Status LED directly above switch */}
      <mesh position={[0, 0.24, 0.014]}>
        <boxGeometry args={[0.068, 0.032, 0.018]} />
        <meshStandardMaterial
          color={active ? ledColor : '#1E1E24'}
          emissive={active ? ledColor : '#000000'}
          emissiveIntensity={active ? 2.4 : 0}
          roughness={0.3}
        />
      </mesh>
      {/* Hex mounting nut collar */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.025]}>
        <cylinderGeometry args={[0.088, 0.094, 0.044, 6]} />
        <meshStandardMaterial
          color={hovered ? '#E2E8F0' : '#9AA1AE'}
          metalness={0.92}
          roughness={0.22}
        />
      </mesh>
      {/* Inner threaded bushing */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.048]}>
        <cylinderGeometry args={[0.056, 0.062, 0.04, 16]} />
        <meshStandardMaterial color="#181A20" metalness={0.75} roughness={0.38} />
      </mesh>
      {/* Hinged brushed chrome lever */}
      <group ref={leverRef} position={[0, 0, 0.055]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.14]} castShadow>
          <cylinderGeometry args={[0.028, 0.02, 0.28, 16]} />
          <meshStandardMaterial color="#E5E7EB" metalness={0.95} roughness={0.14} />
        </mesh>
        <mesh position={[0, 0, 0.28]} castShadow>
          <sphereGeometry args={[0.039, 16, 16]} />
          <meshStandardMaterial color="#F1F5F9" metalness={0.96} roughness={0.12} />
        </mesh>
      </group>
      {/* Invisible generous click hitbox */}
      <mesh position={[0, 0.02, 0.14]} visible={false}>
        <boxGeometry args={[0.28, 0.56, 0.36]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
};

export const RedstoneJewel: React.FC<{
  position: [number, number, number];
  color?: string;
  scale?: number;
}> = ({ position, color = '#DC2626', scale = 1 }) => {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.emissiveIntensity =
      1.85 + Math.sin(state.clock.elapsedTime * 3.1) * 0.55;
  });

  return (
    <group position={position} scale={scale}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.068, 0.074, 0.028, 16]} />
        <meshStandardMaterial color="#8E95A2" metalness={0.92} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, 0.026]} rotation={[Math.PI / 4, Math.PI / 4, 0]}>
        <octahedronGeometry args={[0.044, 0]} />
        <meshStandardMaterial
          ref={matRef}
          color={color}
          emissive={color}
          emissiveIntensity={2.1}
          roughness={0.18}
          metalness={0.2}
        />
      </mesh>
    </group>
  );
};

export const DotMatrixWindow: React.FC<{
  position: [number, number, number];
  width: number;
  height: number;
  text: string;
  color?: string;
  accentBar?: boolean;
}> = ({ position, width, height, text, color = '#F5F0E6', accentBar = false }) => {
  const tex = useMemo(
    () => createDotMatrixDisplayTexture(text, color, '#050507', accentBar),
    [text, color, accentBar]
  );

  return (
    <group position={position}>
      <RoundedBox args={[width + 0.06, height + 0.06, 0.032]} radius={0.015} smoothness={2}>
        <meshStandardMaterial color="#16181F" metalness={0.78} roughness={0.34} />
      </RoundedBox>
      <mesh position={[0, 0, 0.018]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[width, height]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          transparent
          opacity={0.06}
          roughness={0.05}
          metalness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </mesh>
    </group>
  );
};

export const TactileKeycap: React.FC<{
  position: [number, number, number];
  width?: number;
  height?: number;
  depth?: number;
  color?: string;
  glowColor?: string;
  onPress?: () => void;
}> = ({
  position,
  width = 0.24,
  height = 0.22,
  depth = 0.11,
  color = '#1B1D24',
  glowColor,
  onPress,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [pressed, setPressed] = useState(false);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const zTarget = pressed ? -0.042 : 0;
    groupRef.current.position.z = THREE.MathUtils.damp(
      groupRef.current.position.z,
      zTarget,
      20,
      delta
    );
  });

  return (
    <group position={position}>
      {/* Recessed well socket */}
      <mesh position={[0, 0, -0.01]}>
        <boxGeometry args={[width + 0.04, height + 0.04, 0.03]} />
        <meshStandardMaterial color="#050507" roughness={0.9} />
      </mesh>
      {glowColor && (
        <mesh position={[0, -height * 0.56, 0.004]}>
          <boxGeometry args={[width * 0.65, 0.016, 0.014]} />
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
          radius={0.022}
          smoothness={2}
          position={[0, 0, depth * 0.45]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.36} metalness={0.22} />
        </RoundedBox>
        {/* Sculpted top dish bevel */}
        <RoundedBox
          args={[width * 0.78, height * 0.76, 0.022]}
          radius={0.015}
          smoothness={2}
          position={[0, 0, depth * 0.91]}
        >
          <meshStandardMaterial
            color={color === '#DC2626' ? '#EF4444' : '#23262F'}
            roughness={0.44}
            metalness={0.18}
          />
        </RoundedBox>
      </group>
    </group>
  );
};
