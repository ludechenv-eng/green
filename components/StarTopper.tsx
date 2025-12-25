
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppState, CONFIG } from '../constants';

const StarTopper: React.FC<{ position: [number, number, number], appState: AppState }> = ({ position, appState }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const sparklesRef = useRef<THREE.Points>(null);

  const starShape = useMemo(() => {
    const shape = new THREE.Shape();
    const outerRadius = 5;
    const innerRadius = 2.2;
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i / 10) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }, []);

  const sparkleData = useMemo(() => {
    const count = 120;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 1.5;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 1.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
      vel[i * 3] = (Math.random() - 0.5) * 0.03;
      vel[i * 3 + 1] = Math.random() * 0.06;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.03;
    }
    return { pos, vel };
  }, []);

  useFrame((state, delta) => {
    if (meshRef.current) {
      const targetY = appState === 'TREE' ? position[1] : 18;
      meshRef.current.position.y += (targetY - meshRef.current.position.y) * 0.1;
      meshRef.current.rotation.y += delta * 1.5;
      const s = 0.14 + Math.sin(state.clock.elapsedTime * 3) * 0.015;
      meshRef.current.scale.setScalar(appState === 'TREE' ? s : 0.01);
    }

    if (sparklesRef.current) {
      const posAttr = sparklesRef.current.geometry.attributes.position;
      for (let i = 0; i < 120; i++) {
        posAttr.setX(i, posAttr.getX(i) + sparkleData.vel[i * 3]);
        posAttr.setY(i, posAttr.getY(i) + sparkleData.vel[i * 3 + 1]);
        posAttr.setZ(i, posAttr.getZ(i) + sparkleData.vel[i * 3 + 2]);
        
        if (posAttr.getY(i) > 2.5) {
          posAttr.setX(i, (Math.random() - 0.5) * 1.2);
          posAttr.setY(i, 0);
          posAttr.setZ(i, (Math.random() - 0.5) * 1.2);
        }
      }
      posAttr.needsUpdate = true;
      sparklesRef.current.position.copy(meshRef.current!.position);
      sparklesRef.current.visible = appState === 'TREE';
    }
  });

  return (
    <group>
      <mesh ref={meshRef} position={position}>
        <extrudeGeometry args={[starShape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15 }]} />
        <meshStandardMaterial color="white" emissive={CONFIG.colors.leafPrimary} emissiveIntensity={4} />
      </mesh>
      
      <points ref={sparklesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={120} array={sparkleData.pos} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.04} color="#FFFFFF" transparent opacity={0.6} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
};

export default StarTopper;
