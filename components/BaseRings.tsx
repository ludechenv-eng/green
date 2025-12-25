
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG } from '../constants';

const Ring: React.FC<{ radius: number, speed: number, particleCount: number, color: string, dir: number }> = ({ radius, speed, particleCount, color, dir }) => {
  const ref = useRef<THREE.Group>(null);

  const points = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const variance = (Math.random() - 0.5) * 0.5;
      pos[i * 3] = Math.cos(angle) * (radius + variance);
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.2;
      pos[i * 3 + 2] = Math.sin(angle) * (radius + variance);
    }
    return pos;
  }, [radius, particleCount]);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * speed * dir;
      // Slight wobbling
      ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
    }
  });

  return (
    <group ref={ref}>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={points}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.06}
          color={color}
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
};

const BaseRings: React.FC = () => {
  return (
    <group position={[0, -0.2, 0]}>
      {/* Reduced particle counts for optimization */}
      <Ring radius={4.0} speed={0.4} particleCount={400} color={CONFIG.colors.star} dir={1} />
      <Ring radius={4.8} speed={0.25} particleCount={600} color={CONFIG.colors.decoration} dir={-1} />
      <Ring radius={5.5} speed={0.15} particleCount={800} color={CONFIG.colors.star} dir={1} />
    </group>
  );
};

export default BaseRings;
