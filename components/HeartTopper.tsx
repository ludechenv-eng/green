
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG } from '../constants';

const HeartTopper: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  const heartShape = useMemo(() => {
    const shape = new THREE.Shape();
    const x = 0, y = 0;
    shape.moveTo(x + 5, y + 5);
    shape.bezierCurveTo(x + 5, y + 5, x + 4, y, x, y);
    shape.bezierCurveTo(x - 6, y, x - 6, y + 7, x - 6, y + 7);
    shape.bezierCurveTo(x - 6, y + 11, x - 3, y + 15.4, x + 5, y + 19);
    shape.bezierCurveTo(x + 12, y + 15.4, x + 16, y + 11, x + 16, y + 7);
    shape.bezierCurveTo(x + 16, y + 7, x + 16, y, x + 10, y);
    shape.bezierCurveTo(x + 7, y, x + 5, y + 5, x + 5, y + 5);
    return shape;
  }, []);

  const extrudeSettings = {
    depth: 2,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 2,
    bevelSize: 1,
    bevelThickness: 1
  };

  useFrame((state) => {
    if (meshRef.current) {
      const pulse = 1.0 + Math.sin(state.clock.elapsedTime * 3.0) * 0.1;
      meshRef.current.scale.set(pulse, pulse, pulse);
      meshRef.current.rotation.y = state.clock.elapsedTime * 1.5;
    }
  });

  return (
    <mesh ref={meshRef} position={position} scale={0.05} rotation={[Math.PI, 0, 0]}>
      <extrudeGeometry args={[heartShape, extrudeSettings]} />
      {/* Fix: Map heart color to leafSecondary from CONFIG */}
      <meshStandardMaterial 
        color={CONFIG.colors.leafSecondary} 
        emissive={CONFIG.colors.leafSecondary} 
        emissiveIntensity={2} 
        transparent 
        opacity={0.9} 
      />
    </mesh>
  );
};

export default HeartTopper;
