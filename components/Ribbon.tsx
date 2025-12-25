
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppState, CONFIG } from '../constants';

const Ribbon: React.FC<{ appState: AppState }> = ({ appState }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 300; // Optimized count
  const tempObject = useMemo(() => new THREE.Object3D(), []);

  const data = useMemo(() => {
    const treePos = [];
    const explodePos = [];
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const angle = t * Math.PI * 2 * 3.5; // 3.5圈
      const y = t * 8.5;
      const r = (8.5 - y) * 0.45 + 0.1;
      
      treePos.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      explodePos.push(new THREE.Vector3(
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30
      ));
    }
    return { treePos, explodePos };
  }, [count]);

  const currentPos = useRef(data.treePos.map(p => p.clone()));

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    const lerpSpeed = 3.0 * delta;
    const groupRotation = time * 0.2;

    for (let i = 0; i < count; i++) {
      const target = appState === 'TREE' ? data.treePos[i] : data.explodePos[i];
      currentPos.current[i].lerp(target, lerpSpeed);
      
      const pos = currentPos.current[i].clone();
      const originalX = pos.x;
      const originalZ = pos.z;
      pos.x = originalX * Math.cos(groupRotation) - originalZ * Math.sin(groupRotation);
      pos.z = originalX * Math.sin(groupRotation) + originalZ * Math.cos(groupRotation);

      tempObject.position.copy(pos);
      tempObject.scale.setScalar(0.04);
      tempObject.rotation.set(time + i, time * 0.5, 0);
      tempObject.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObject.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <tetrahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="white" emissive="white" emissiveIntensity={2} />
    </instancedMesh>
  );
};

export default Ribbon;
