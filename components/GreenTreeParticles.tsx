
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG } from '../constants';

const vertexShader = `
  uniform float uTime;
  attribute float aSize;
  attribute vec3 aRandom;
  attribute float aTier;
  varying vec3 vColor;
  varying float vDistToCenter;

  void main() {
    vec3 pos = position;

    // Sine-wave breathing effect
    float breathe = sin(uTime * 1.5 + pos.y * 0.5) * 0.05;
    pos.xz *= 1.0 + breathe;

    // Upward micro-drift
    pos.y += mod(uTime * 0.2 + aRandom.y * 10.0, 1.0) * 0.1;

    // Noise-based flicker displacement
    pos += aRandom * sin(uTime * 5.0 + pos.y) * 0.02;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;

    vColor = color;
    vDistToCenter = length(pos.xz);
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vDistToCenter;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    // Soft Gaussian-like sprite
    float strength = exp(-dist * 8.0);

    // Alpha Decay Logic: 1/Density
    // Higher density in center (low vDistToCenter) -> lower opacity per particle
    float densityFactor = exp(-vDistToCenter * 2.5);
    float alpha = strength * (1.0 / (1.0 + densityFactor * 4.0));
    
    // Smooth transition for the edges
    alpha *= smoothstep(0.5, 0.0, dist);

    gl_FragColor = vec4(vColor, alpha);
  }
`;

const GreenTreeParticles: React.FC = () => {
  const meshRef = useRef<THREE.Points>(null);
  // Fix: Use instanceCount instead of count
  const count = CONFIG.instanceCount;

  const { positions, colors, sizes, randomness } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const randomness = new Float32Array(count * 3);

    // Fix: Map core, radiant, mid, edge to existing colors in CONFIG
    const colorCore = new THREE.Color(CONFIG.colors.leafPrimary);
    const colorRadiant = new THREE.Color(CONFIG.colors.leafSecondary);
    const colorMid = new THREE.Color(CONFIG.colors.decoration);
    const colorEdge = new THREE.Color(CONFIG.colors.star);

    for (let i = 0; i < count; i++) {
      // Tree height from 0 to 8
      const y = Math.pow(Math.random(), 1.2) * 8;
      
      // Tier logic: create 4-5 organic downward tiers
      const tierFrequency = 3.5;
      const tierWave = Math.cos(y * tierFrequency) * 0.2 + 0.8;
      
      // Base radius decreases with height (cone shape)
      const radiusAtHeight = (8 - y) * 0.45 * tierWave;
      
      // Volumetric distribution: cluster exponentially towards center
      const r = Math.pow(Math.random(), 2.0) * radiusAtHeight;
      const theta = Math.random() * Math.PI * 2;

      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Color mapping: Core -> Radiant -> Mid -> Edge
      const distRatio = r / (radiusAtHeight + 0.01);
      const mixedColor = new THREE.Color();
      
      if (distRatio < 0.3) {
        mixedColor.lerpColors(colorCore, colorRadiant, distRatio / 0.3);
      } else if (distRatio < 0.7) {
        mixedColor.lerpColors(colorRadiant, colorMid, (distRatio - 0.3) / 0.4);
      } else {
        mixedColor.lerpColors(colorMid, colorEdge, (distRatio - 0.7) / 0.3);
      }

      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;

      sizes[i] = Math.random() * 2.0 + 1.0;

      randomness[i * 3] = (Math.random() - 0.5) * 0.2;
      randomness[i * 3 + 1] = (Math.random() - 0.5) * 0.2;
      randomness[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
    }

    return { positions, colors, sizes, randomness };
  }, [count]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 }
  }), []);

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = state.clock.elapsedTime;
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
        <bufferAttribute
          attach="attributes-aSize"
          count={count}
          array={sizes}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={count}
          array={randomness}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        vertexColors
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default GreenTreeParticles;
