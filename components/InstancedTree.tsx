
import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG, AppState } from '../constants';

const InstancedTree: React.FC<{ appState: AppState }> = ({ appState }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const decoRef = useRef<THREE.InstancedMesh>(null);
  
  const count = CONFIG.instanceCount;
  const decoCount = Math.floor(count * 0.15); 

  const tempObject = useMemo(() => new THREE.Object3D(), []);

  const data = useMemo(() => {
    const treePositions: THREE.Vector3[] = [];
    const explodePositions: THREE.Vector3[] = [];
    const treeRotations: THREE.Euler[] = [];
    
    for (let i = 0; i < count; i++) {
      const y = Math.pow(Math.random(), 1.1) * 8.5;
      const tierFreq = 3.5;
      const tierWave = Math.cos(y * tierFreq) * 0.15 + 0.85;
      const radiusAtHeight = (8.5 - y) * 0.45 * tierWave;
      const r = Math.pow(Math.random(), 0.8) * radiusAtHeight;
      const theta = Math.random() * Math.PI * 2;
      
      treePositions.push(new THREE.Vector3(
        Math.cos(theta) * r,
        y,
        Math.sin(theta) * r
      ));
      treeRotations.push(new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0));

      explodePositions.push(new THREE.Vector3(
        (Math.random() - 0.5) * 25,
        (Math.random() - 0.5) * 25,
        (Math.random() - 0.5) * 25
      ));
    }
    return { treePositions, explodePositions, treeRotations };
  }, [count]);

  useEffect(() => {
    if (!meshRef.current || !decoRef.current) return;
    
    for (let i = 0; i < count; i++) {
      const isDeco = i < decoCount;
      const color = isDeco 
        ? new THREE.Color(CONFIG.colors.decoration).lerp(new THREE.Color('white'), Math.random() * 0.4)
        : new THREE.Color(CONFIG.colors.leafPrimary).lerp(new THREE.Color(CONFIG.colors.leafSecondary), Math.random() * 0.3);
      
      if (isDeco) {
        decoRef.current.setColorAt(i, color);
      } else {
        meshRef.current.setColorAt(i, color);
      }
    }
    meshRef.current.instanceColor!.needsUpdate = true;
    decoRef.current.instanceColor!.needsUpdate = true;
  }, []);

  const currentPositions = useRef(data.treePositions.map(p => p.clone()));

  useFrame((state, delta) => {
    if (!meshRef.current || !decoRef.current) return;

    const lerpSpeed = 4.0 * delta;
    const time = state.clock.elapsedTime;
    
    // Internal autonomous rotation is now slower to allow hand control to be dominant
    const internalRotation = time * 0.1;

    for (let i = 0; i < count; i++) {
      const isDeco = i < decoCount;
      const targetPos = appState === 'TREE' ? data.treePositions[i] : data.explodePositions[i];
      
      currentPositions.current[i].lerp(targetPos, lerpSpeed);
      tempObject.position.copy(currentPositions.current[i]);
      
      // Vertical oscillation
      const oscillationFreq = isDeco ? 2.5 : 1.0;
      const oscillationAmp = isDeco ? 0.08 : 0.05;
      tempObject.position.y += Math.sin(time * oscillationFreq + i) * oscillationAmp;
      
      // Micro-rotation for depth
      const originalX = tempObject.position.x;
      const originalZ = tempObject.position.z;
      tempObject.position.x = originalX * Math.cos(internalRotation) - originalZ * Math.sin(internalRotation);
      tempObject.position.z = originalX * Math.sin(internalRotation) + originalZ * Math.cos(internalRotation);

      tempObject.rotation.copy(data.treeRotations[i]);
      
      if (isDeco) {
        tempObject.rotation.x += time * 0.4;
        tempObject.rotation.z += time * 0.2;
        tempObject.rotation.y += time * 0.6;
      } else {
        tempObject.rotation.y += time * (i % 2 === 0 ? 0.3 : -0.3);
      }
      
      const baseScale = isDeco ? 0.12 : 0.08;
      const pulse = isDeco ? (1.0 + Math.sin(time * 3.0 + i) * 0.15) : 1.0;
      tempObject.scale.setScalar(baseScale * pulse);
      
      tempObject.updateMatrix();
      
      if (isDeco) {
        decoRef.current.setMatrixAt(i, tempObject.matrix);
      } else {
        meshRef.current.setMatrixAt(i, tempObject.matrix);
      }
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    decoRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={meshRef} args={[undefined, undefined, count - decoCount]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial 
          metalness={0.8} 
          roughness={0.2} 
          emissive={CONFIG.colors.leafPrimary} 
          emissiveIntensity={0.8} 
          envMapIntensity={2.0}
        />
      </instancedMesh>

      <instancedMesh ref={decoRef} args={[undefined, undefined, decoCount]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshPhysicalMaterial 
          metalness={1.0} 
          roughness={0.02} 
          transmission={0.8} 
          thickness={1.5}
          envMapIntensity={2.5}
        />
      </instancedMesh>
    </group>
  );
};

export default InstancedTree;
