import React, { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text3D, Center } from '@react-three/drei';
import * as THREE from 'three';
import { VectorSpring, QuaternionSpring, Spring } from '../../utils/spring';
import type { Font } from 'three-stdlib';

export interface AnimatedLetterProps {
  char: string;
  targetPos: THREE.Vector3;
  font: string; // The URL to the JSON font file
  size?: number;
  depth?: number;
  color?: string;
  isExiting?: boolean;
  delay?: number;
  onExitComplete?: () => void;
  swirlStrength?: number;
  randomness?: number;
}

export function AnimatedLetter({
  char,
  targetPos,
  font,
  size = 1,
  depth = 0.2,
  color = '#ffffff',
  isExiting = false,
  delay = 0,
  onExitComplete,
  swirlStrength = 1,
  randomness = 1,
}: AnimatedLetterProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  // Seed random values based on the character and its target position 
  // so it's somewhat deterministic but looks random
  const seed = useMemo(() => Math.random(), []);
  
  // Physics springs
  const [posSpring] = useState(() => {
    // Start from a random position
    const startPos = new THREE.Vector3(
      targetPos.x + (Math.random() - 0.5) * 10 * randomness,
      targetPos.y + (Math.random() - 0.5) * 10 * randomness,
      targetPos.z + (Math.random() - 0.5) * 10 * randomness + 5
    );
    return new VectorSpring(startPos, targetPos, 120, 12, 1);
  });

  const [rotSpring] = useState(() => {
    // Start from a random rotation
    const startRot = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        Math.random() * Math.PI * 2 * randomness,
        Math.random() * Math.PI * 2 * randomness,
        Math.random() * Math.PI * 2 * randomness
      )
    );
    return new QuaternionSpring(startRot, new THREE.Quaternion(), 100, 12, 1);
  });

  const [scaleSpring] = useState(() => {
    return new Spring(0, 1, 150, 10, 1);
  });

  // Track time for delay and idle animations
  const timeRef = useRef(0);
  const mountedTime = useRef(performance.now());
  
  // Update targets if isExiting changes
  useEffect(() => {
    if (isExiting) {
      posSpring.setTarget(new THREE.Vector3(
        targetPos.x + (Math.random() - 0.5) * 5,
        targetPos.y + (Math.random() - 0.5) * 5,
        targetPos.z + 5
      ));
      
      const exitRot = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        )
      );
      rotSpring.setTarget(exitRot);
      scaleSpring.setTarget(0);
    } else {
      posSpring.setTarget(targetPos);
      rotSpring.setTarget(new THREE.Quaternion());
      scaleSpring.setTarget(1);
    }
  }, [isExiting, targetPos, posSpring, rotSpring, scaleSpring]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    // Handle delay
    const now = performance.now();
    const elapsed = (now - mountedTime.current) / 1000;
    if (elapsed < delay && !isExiting) {
      return; 
    }

    timeRef.current += delta;
    const t = timeRef.current;

    // Update springs
    const p = posSpring.update(delta);
    const r = rotSpring.update(delta);
    const s = scaleSpring.update(delta);

    // No idle floating, breathing, or swirling as requested
    groupRef.current.position.set(p.x, p.y, p.z);
    
    // Apply rotation spring
    groupRef.current.quaternion.copy(r);
    
    groupRef.current.scale.setScalar(s);

    // Check if exit is complete
    if (isExiting && s < 0.01 && onExitComplete) {
      onExitComplete();
    }
  });

  return (
    <group ref={groupRef}>
      {/* We center the text geometry so rotations happen around its center */}
      <Center>
        <Text3D
          font={font}
          size={size}
          height={depth}
          curveSegments={4}
          bevelEnabled
          bevelThickness={size * 0.02}
          bevelSize={size * 0.02}
          bevelOffset={0}
          bevelSegments={2}
        >
          {char}
          <meshStandardMaterial 
            color={color} 
            roughness={0.2} 
            metalness={0.8}
            envMapIntensity={2} 
          />
        </Text3D>
      </Center>
    </group>
  );
}
