import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useFont } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatedLetter } from './AnimatedLetter';
import { calculateTextLayout } from '../../utils/textLayout';
import type { Font } from 'three-stdlib';

export interface AnimatedTextProps {
  text: string;
  font?: string;
  size?: number;
  depth?: number;
  color?: string;
  letterSpacing?: number;
  lineHeight?: number;
  animationSpeed?: number;
  swirlStrength?: number;
  randomness?: number;
  position?: [number, number, number];
}

interface LetterItem {
  id: string; // unique stable key
  char: string;
  targetPos: THREE.Vector3;
  isExiting: boolean;
}

const DEFAULT_FONT = "https://threejs.org/examples/fonts/helvetiker_bold.typeface.json";

function AnimatedTextInner({
  text,
  font = DEFAULT_FONT,
  size = 0.7,
  depth = 0.15,
  color = '#ffffff',
  letterSpacing = 0.08,
  lineHeight = 1.1,
  animationSpeed = 1,
  swirlStrength = 1,
  randomness = 1,
}: Omit<AnimatedTextProps, 'position'>) {
  // useFont suspends until the font is loaded, allowing precise layout calculations
  const loadedFont = useFont(font) as Font;
  
  const [activeLetters, setActiveLetters] = useState<LetterItem[]>([]);
  const nextIdRef = useRef(0);

  useEffect(() => {
    // 1. Calculate the precise layout bounds for the new text string
    const layout = calculateTextLayout(text, loadedFont, size, letterSpacing, lineHeight);
    
    setActiveLetters(prev => {
      const nextLetters: LetterItem[] = [];
      const unusedPrev = [...prev];
      
      // 2. Map new layout to letters (Reusing existing ones when possible)
      layout.chars.forEach((layoutChar) => {
        // Find a matching character in the unused prev pool that isn't already exiting
        const matchIdx = unusedPrev.findIndex(p => p.char === layoutChar.char && !p.isExiting);
        
        let id: string;
        let targetPos: THREE.Vector3 | undefined;
        if (matchIdx !== -1) {
          // Reuse the existing letter!
          const reused = unusedPrev[matchIdx];
          id = reused.id;
          // Keep the very same Vector3 instance when the glyph isn't actually
          // moving, so the letter's props stay referentially equal and it neither
          // re-renders nor gets kicked back out of its resting state.
          if (reused.targetPos.x === layoutChar.x && reused.targetPos.y === layoutChar.y) {
            targetPos = reused.targetPos;
          }
          unusedPrev.splice(matchIdx, 1); // Remove from unused pool
        } else {
          // Create a new letter
          id = `letter_${nextIdRef.current++}`;
        }
        
        nextLetters.push({
          id,
          char: layoutChar.char,
          targetPos: targetPos ?? new THREE.Vector3(layoutChar.x, layoutChar.y, 0),
          isExiting: false,
        });
      });
      
      // 3. Any previous letters that weren't reused get marked to fly away
      const exitingLetters = unusedPrev.map(p => (
        p.isExiting ? p : { ...p, isExiting: true }
      ));
      
      return [...nextLetters, ...exitingLetters];
    });
  }, [text, loadedFont, size, letterSpacing, lineHeight]);

  // Stable identity: a letter finishing its exit must not invalidate the props of
  // every other letter still on screen.
  const handleExitComplete = useCallback((id: string) => {
    // Remove the letter completely from the React tree once its animation finishes
    setActiveLetters(prev => prev.filter(p => p.id !== id));
  }, []);

  return (
    <group>
      {activeLetters.map((item, i) => (
        <AnimatedLetter
          key={item.id}
          id={item.id}
          char={item.char}
          targetPos={item.targetPos}
          font={font}
          size={size}
          depth={depth}
          color={color}
          isExiting={item.isExiting}
          // Delay only affects new components (based on mount time)
          delay={item.isExiting ? 0 : i * (0.05 / animationSpeed)} 
          onExitComplete={handleExitComplete}
          swirlStrength={swirlStrength}
          randomness={randomness}
        />
      ))}
    </group>
  );
}

export default function AnimatedText(props: AnimatedTextProps) {
  return (
    <group position={props.position}>
      <React.Suspense fallback={null}>
        <AnimatedTextInner {...props} />
      </React.Suspense>
    </group>
  );
}
