
import React from 'react';
import GreenTreeParticles from './GreenTreeParticles';
import SnowParticles from './SnowParticles';
import BaseRings from './BaseRings';
import HeartTopper from './HeartTopper';
import PostEffects from './PostEffects';

const GreenParticleTreeScene: React.FC = () => {
  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 10, 0]} intensity={2} color="#FFCC33" />
      
      <GreenTreeParticles />
      <SnowParticles />
      <BaseRings />
      <HeartTopper position={[0, 9, 0]} />
      
      <PostEffects />
    </>
  );
};

export default GreenParticleTreeScene;
