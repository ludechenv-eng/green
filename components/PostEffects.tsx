
import React from 'react';
import { EffectComposer, Bloom, Noise, Vignette, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { CONFIG } from '../constants';

const PostEffects: React.FC = () => {
  return (
    <EffectComposer disableNormalPass>
      <Bloom 
        luminanceThreshold={0.9} 
        intensity={CONFIG.bloomIntensity} 
        mipmapBlur 
        radius={0.5} 
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Noise opacity={0.04} />
      <Vignette eskil={false} offset={0.05} darkness={1.2} />
    </EffectComposer>
  );
};

export default PostEffects;
