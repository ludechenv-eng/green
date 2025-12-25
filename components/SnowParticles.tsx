
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SnowParticles: React.FC = () => {
  const meshRef = useRef<THREE.Points>(null);
  const count = 800; // Optimized count for better performance

  const [positions, colors, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    
    const colorWhite = new THREE.Color("#FFFFFF");
    const colorPink = new THREE.Color("#FFF0F5"); // Very light pink (LavenderBlush)

    for (let i = 0; i < count; i++) {
      // Spread particles across a large volume to fill the screen
      pos[i * 3] = (Math.random() - 0.5) * 60;
      pos[i * 3 + 1] = Math.random() * 50 - 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 60;
      
      // Variable falling speeds
      spd[i] = 0.02 + Math.random() * 0.08;

      // Randomly choose between white and very light pink
      const chosenColor = Math.random() > 0.4 ? colorWhite : colorPink;
      col[i * 3] = chosenColor.r;
      col[i * 3 + 1] = chosenColor.g;
      col[i * 3 + 2] = chosenColor.b;
    }
    return [pos, col, spd];
  }, []);

  useFrame((state, delta) => {
    if (meshRef.current) {
      const posAttr = meshRef.current.geometry.attributes.position;
      const time = state.clock.elapsedTime;
      
      for (let i = 0; i < count; i++) {
        let y = posAttr.getY(i);
        // Apply vertical movement normalized by frame delta
        y -= speeds[i] * 40 * delta;
        
        // Wrap around to top when hitting bottom
        if (y < -15) y = 35;
        posAttr.setY(i, y);
        
        // Subtle horizontal swaying
        let x = posAttr.getX(i);
        x += Math.sin(time * 0.5 + i) * 0.005;
        posAttr.setX(i, x);
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.07}
        vertexColors
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default SnowParticles;
