import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useFont } from '@react-three/drei';
import * as THREE from 'three';
import { TextGeometry } from 'three-stdlib';
import { VectorSpring, QuaternionSpring, Spring } from '../../utils/spring';
import type { Font } from 'three-stdlib';

export interface AnimatedLetterProps {
  id: string;
  char: string;
  targetPos: THREE.Vector3;
  font: string; // The URL to the JSON font file
  size?: number;
  depth?: number;
  color?: string;
  isExiting?: boolean;
  delay?: number;
  onExitComplete?: (id: string) => void;
  swirlStrength?: number;
  randomness?: number;
}

/**
 * Extruded glyph geometry is expensive to build (shape triangulation + bevelling),
 * and titles cycle every few seconds through a small alphabet. Caching by glyph
 * means each character is triangulated once for the lifetime of the page instead
 * of once per letter per title change.
 */
const geometryCache = new Map<string, THREE.BufferGeometry>();

function getLetterGeometry(font: Font, fontUrl: string, char: string, size: number, depth: number) {
  const key = `${fontUrl}|${char}|${size}|${depth}`;
  let geometry = geometryCache.get(key);

  if (!geometry) {
    geometry = new TextGeometry(char, {
      font: font as never,
      size,
      depth,
      height: depth,
      curveSegments: 4,
      bevelEnabled: true,
      bevelThickness: size * 0.02,
      bevelSize: size * 0.02,
      bevelOffset: 0,
      bevelSegments: 2,
    } as never);
    // Bake the centering in so rotations happen around the glyph's centre without
    // needing a <Center> wrapper measuring bounds on every render.
    geometry.center();
    geometryCache.set(key, geometry);
  }

  return geometry;
}

/** One material per colour, shared by every letter, so the letters can batch. */
const materialCache = new Map<string, THREE.MeshStandardMaterial>();

function getLetterMaterial(color: string) {
  let material = materialCache.get(color);

  if (!material) {
    material = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.2,
      metalness: 0.8,
      envMapIntensity: 2,
    });
    materialCache.set(color, material);
  }

  return material;
}

function AnimatedLetterImpl({
  id,
  char,
  targetPos,
  font,
  size = 1,
  depth = 0.2,
  color = '#ffffff',
  isExiting = false,
  delay = 0,
  onExitComplete,
  randomness = 1,
}: AnimatedLetterProps) {
  const groupRef = useRef<THREE.Group>(null);

  const loadedFont = useFont(font) as Font;
  const geometry = getLetterGeometry(loadedFont, font, char, size, depth);
  const material = getLetterMaterial(color);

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
  const elapsedTime = useRef(0);
  // Once every spring has settled there is nothing left to integrate, so the
  // letter drops out of the per-frame work until its target changes again.
  const atRestRef = useRef(false);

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

    atRestRef.current = false;
  }, [isExiting, targetPos, posSpring, rotSpring, scaleSpring]);

  useFrame((state, delta) => {
    if (!groupRef.current || atRestRef.current) return;

    // Handle delay
    // Count rendered time so a hidden tab cannot consume the entrance delay.
    const frameDelta = Math.min(delta, 0.05);
    elapsedTime.current += frameDelta;
    if (elapsedTime.current < delay && !isExiting) {
      return;
    }

    // Update springs
    const p = posSpring.update(frameDelta);
    const r = rotSpring.update(frameDelta);
    const s = scaleSpring.update(frameDelta);

    // No idle floating, breathing, or swirling as requested
    groupRef.current.position.set(p.x, p.y, p.z);

    // Apply rotation spring
    groupRef.current.quaternion.copy(r);

    groupRef.current.scale.setScalar(s);

    // Check if exit is complete
    if (isExiting) {
      if (s < 0.01 && onExitComplete) {
        atRestRef.current = true;
        onExitComplete(id);
      }
      return;
    }

    if (posSpring.isAtRest && rotSpring.isAtRest && scaleSpring.isAtRest) {
      // Snap exactly onto the target and stop ticking this letter.
      groupRef.current.position.copy(posSpring.target);
      groupRef.current.quaternion.copy(rotSpring.target);
      groupRef.current.scale.setScalar(scaleSpring.target);
      atRestRef.current = true;
    }
  });

  return <group ref={groupRef}><mesh geometry={geometry} material={material} /></group>;
}

/**
 * Letters are re-rendered as a set whenever any single letter finishes exiting,
 * so memoising keeps a title change from reconciling every glyph N times over.
 */
export const AnimatedLetter = React.memo(AnimatedLetterImpl);
