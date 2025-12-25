
import { ParticleConfig } from './types';

export const CONFIG = {
  instanceCount: 4500,
  bloomIntensity: 2.2,
  colors: {
    leafPrimary: '#00FF7F',    // Spring Green
    leafSecondary: '#006400',  // Dark Green
    decoration: '#FDF8FF',     // White/Lavender for contrast
    ribbon: '#FFFFFF',
    bg: '#050103',
    star: '#FFFFFF'
  },
  rotationSpeed: 0.5
};

export type AppState = 'TREE' | 'EXPLODE';
