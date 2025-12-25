
import React, { useEffect, useRef, useState } from 'react';
import { AppState } from '../constants';

interface Props {
  onGesture: (state: AppState) => void;
  onRotate: (rotation: number) => void;
}

const HandGestureController: React.FC<Props> = ({ onGesture, onRotate }) => {
  const [cameraActive, setCameraActive] = useState(false);
  const [lastGesture, setLastGesture] = useState<string>('NONE');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isMounted = useRef(true);
  
  // Smoothing values
  const smoothedX = useRef(0.5);

  useEffect(() => {
    isMounted.current = true;
    videoRef.current = document.getElementById('video-input') as HTMLVideoElement;
    if (!videoRef.current) return;

    // @ts-ignore - MediaPipe is globally loaded via script tags
    const hands = new window.Hands({
      locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.6,
    });

    hands.onResults((results: any) => {
      if (!isMounted.current) return;
      
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        const indexTip = landmarks[8];
        const tips = [8, 12, 16, 20];
        const mcps = [5, 9, 13, 17];
        
        let fingersExtended = 0;
        tips.forEach((tipIdx, i) => {
          if (landmarks[tipIdx].y < landmarks[mcps[i]].y) fingersExtended++;
        });

        const thumbTip = landmarks[4];
        const pinchDist = Math.sqrt(
          Math.pow(thumbTip.x - indexTip.x, 2) + 
          Math.pow(thumbTip.y - indexTip.y, 2)
        );
        const isPinching = pinchDist < 0.05;

        const isFist = fingersExtended <= 1 || isPinching;
        const isOpen = fingersExtended >= 3;

        if (isFist && lastGesture !== 'FIST') {
          setLastGesture('FIST');
          onGesture('TREE');
        } else if (isOpen && lastGesture !== 'OPEN') {
          setLastGesture('OPEN');
          onGesture('EXPLODE');
        }

        if (isOpen) {
          const rawX = landmarks[0].x;
          smoothedX.current += (rawX - smoothedX.current) * 0.15;
          const rotationAngle = (0.5 - smoothedX.current) * Math.PI * 2.5;
          onRotate(rotationAngle);
        }
      }
    });

    // @ts-ignore
    const camera = new window.Camera(videoRef.current, {
      onFrame: async () => {
        if (!isMounted.current) return;
        try {
          await hands.send({ image: videoRef.current! });
        } catch (e) {
          console.warn("Hand tracking frame skipped due to instance disposal", e);
        }
      },
      width: 640,
      height: 480,
    });

    camera.start().then(() => {
      if (isMounted.current) {
        setCameraActive(true);
        if (videoRef.current) videoRef.current.style.display = 'block';
      }
    });

    return () => {
      isMounted.current = false;
      camera.stop();
      hands.close();
      if (videoRef.current) videoRef.current.style.display = 'none';
    };
  }, [onGesture, onRotate, lastGesture]);

  return (
    <div className="fixed top-10 right-10 z-50 pointer-events-none flex flex-col items-end">
      <div className={`px-4 py-2 rounded-full border text-[10px] tracking-widest transition-all duration-500 backdrop-blur-md ${
        cameraActive ? 'bg-green-500/10 border-green-500/50 text-green-400' : 'bg-red-500/10 border-red-500/50 text-red-400'
      }`}>
        DUAL-INPUT SENSORS: {cameraActive ? 'ACTIVE' : 'INITIALIZING...'}
      </div>
      {cameraActive && (
        <div className="mt-3 space-y-1 text-right">
          <div className="text-[#00FF7F] text-[9px] font-bold uppercase tracking-[0.2em] opacity-80 bg-black/60 px-2 py-1.5 rounded-lg border border-white/5">
            ✊ Grip: Form Tree
          </div>
          <div className="text-[#00FF7F] text-[9px] font-bold uppercase tracking-[0.2em] opacity-80 bg-black/60 px-2 py-1.5 rounded-lg border border-white/5">
            ✋ Open: Trigger Burst
          </div>
          <div className="text-white/40 text-[8px] font-medium uppercase tracking-[0.3em] mt-2 px-2">
            * or click anywhere to toggle
          </div>
        </div>
      )}
    </div>
  );
};

export default HandGestureController;
