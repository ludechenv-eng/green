
import React from 'react';
import InstancedTree from './InstancedTree';
import Ribbon from './Ribbon';
import StarTopper from './StarTopper';
import SnowParticles from './SnowParticles';
import PostEffects from './PostEffects';
import { AppState } from '../constants';

const Scene: React.FC<{ appState: AppState, handRotation: number }> = ({ appState, handRotation }) => {
  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={3} color="#FF99CC" />
      <pointLight position={[-10, 5, -5]} intensity={2} color="#FDF8FF" />
      <spotLight position={[0, 20, 0]} angle={0.3} penumbra={1} intensity={5} color="white" />
      
      <SnowParticles />
      <group rotation={[0, handRotation, 0]}>
        <InstancedTree appState={appState} />
        <Ribbon appState={appState} />
        <StarTopper appState={appState} position={[0, 9, 0]} />
      </group>
      
      <PostEffects />
    </>
  );
};

export default Scene;
