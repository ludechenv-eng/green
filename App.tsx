
import React, { Suspense, useState, useCallback, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader, OrbitControls } from '@react-three/drei';
import Scene from './components/Scene';
import HandGestureController from './components/HandGestureController';
import { CONFIG, AppState } from './constants';

const Overlay: React.FC<{ state: AppState; showVerse: boolean }> = ({ state, showVerse }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-10 z-10">
      {/* Header Info */}
      <div className="flex justify-between items-start">
        <div className="text-white">
          <h2 className="font-cinzel text-xs tracking-[0.5em] text-[#00FF7F] opacity-90 uppercase">Season's Greetings</h2>
          <h1 className="font-cinzel text-5xl md:text-7xl font-bold mt-2 tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-[#00FF7F] to-[#006400]">
            MERRY<br />CHRISTMAS
          </h1>
        </div>
        <div className="text-right hidden md:block">
          <p className="text-white font-cinzel text-xs tracking-widest opacity-40 uppercase">Dual-Mode Neural Interface</p>
          <p className="text-[#00FF7F] text-[10px] tracking-[0.3em] font-bold mt-1 uppercase">
            STATUS: <span className={state === 'EXPLODE' ? 'animate-pulse text-white' : ''}>{state}</span>
          </p>
          <p className="text-white/30 text-[8px] tracking-widest mt-1 uppercase">[ CLICK CANVAS TO TOGGLE ]</p>
        </div>
      </div>

      {/* Centered Horizontal Green Handwriting Card */}
      <div className="absolute inset-0 flex items-center justify-center p-6">
        <div 
          className={`green-card w-full max-w-2xl px-12 py-16 md:px-20 md:py-20 rounded-[2.5rem] text-center flex flex-col items-center justify-center transition-all duration-1000 ease-out transform ${
            showVerse ? 'opacity-100 translate-y-0 scale-100 rotate-0' : 'opacity-0 translate-y-12 scale-95 rotate-1'
          }`}
        >
          {/* Greeting Header */}
          <p className="font-handwriting text-white/80 text-2xl md:text-3xl mb-4">
            To my dear friend,
          </p>

          <h2 className="font-handwriting text-white text-5xl md:text-7xl font-bold mb-8 text-white-glow">
            Merry Christmas
          </h2>
          
          {/* Divider */}
          <div className="h-[1px] w-32 bg-white/20 mb-10" />

          {/* Verse */}
          <p className="font-handwriting text-white/90 text-xl md:text-2xl leading-relaxed max-w-[90%] mb-8">
            "And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus."
          </p>

          {/* Reference */}
          <p className="font-cinzel text-white/40 text-[0.7rem] tracking-[0.4em] uppercase">
            Philippians 4:7
          </p>
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex justify-end items-end">
        <div className="font-cinzel text-white text-4xl opacity-10">2024</div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('TREE');
  const [handRotation, setHandRotation] = useState(0);
  const [showVerse, setShowVerse] = useState(false);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toggleAppState = useCallback(() => {
    setAppState(prev => prev === 'TREE' ? 'EXPLODE' : 'TREE');
  }, []);

  const handleGesture = useCallback((newState: AppState) => {
    setAppState(newState);
  }, []);

  const handleRotation = useCallback((rotation: number) => {
    setHandRotation(rotation);
  }, []);

  // Verse logic: 2s delay to show on EXPLODE, then auto-hide after 5s
  useEffect(() => {
    // Clear any existing timers first
    if (showTimerRef.current) clearTimeout(showTimerRef.current);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);

    if (appState === 'EXPLODE') {
      // Step 1: Delay for the "Explosion" animation to settle
      showTimerRef.current = setTimeout(() => {
        setShowVerse(true);
        
        // Step 2: Set a second timer to hide the card after it has been seen
        hideTimerRef.current = setTimeout(() => {
          setShowVerse(false);
        }, 5000); // Card stays visible for 5 seconds
      }, 2000); // Card appears after 2 seconds
    } else {
      setShowVerse(false);
    }

    return () => {
      if (showTimerRef.current) clearTimeout(showTimerRef.current);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [appState]);

  return (
    <div 
      className="w-full h-screen relative bg-[#050103] cursor-pointer"
      onClick={(e) => {
        toggleAppState();
      }}
    >
      <HandGestureController 
        onGesture={handleGesture} 
        onRotate={handleRotation}
      />
      
      <Suspense fallback={<div className="text-[#00FF7F] font-cinzel flex items-center justify-center h-full tracking-widest animate-pulse uppercase">Calibrating Neural Sensors...</div>}>
        <Canvas
          shadows
          camera={{ position: [0, 5, 18], fov: 45 }}
          gl={{ 
            antialias: true, 
            powerPreference: "high-performance"
          }}
          dpr={[1, 2]}
        >
          <color attach="background" args={[CONFIG.colors.bg]} />
          <Scene appState={appState} handRotation={handRotation} />
          <OrbitControls 
            enablePan={false}
            enableZoom={true}
            minDistance={5}
            maxDistance={40}
            target={[0, 4, 0]}
            autoRotate={appState === 'TREE'}
            autoRotateSpeed={0.5}
          />
        </Canvas>
      </Suspense>
      <Overlay state={appState} showVerse={showVerse} />
      <Loader />
    </div>
  );
};

export default App;
