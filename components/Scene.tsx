"use client";

import { useRef, Suspense, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Float, useGLTF, useAnimations, Billboard, useFBX, Loader } from "@react-three/drei";
import { EffectComposer, Noise } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import AnimatedText from "./AnimatedText";

type Role = 'friend' | 'foe' | 'employer';

// Preload the models so they are ready as soon as the role changes
useFBX.preload('model1/scene.gltf');
useGLTF.preload('model2/scene.gltf');
useGLTF.preload('model3/scene.gltf');

function Model({ url }: { url: string }) {
  const { scene, animations } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);
  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    // Play the first animation if it exists
    if (animations && animations.length > 0) {
      const actionName = animations[0].name;
      actions[actionName]?.play();
    }
  }, [animations, actions]);

  useEffect(() => {
    // Traverse the scene and adjust materials
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        // Adjust the eye material
        if (child.material && child.material.name === "auge.002") {
          child.material.emissiveIntensity = 3;
          // child.material.transparent = true;
          child.material.blending = THREE.AdditiveBlending;
          child.material.depthWrite = false;
          child.material.depthTest = false; // Forces it to render on top of the sphere!
          child.material.emissive = new THREE.Color(0xffffff); // Ensures the emissive color is bright white
          child.material.needsUpdate = true;
        }

        // Ensure the sphere itself is visible but allows the eye to shine through
        // if the eye is inside or overlapping
        if (child.material && child.material.name === "palantir.002") {
          child.material.transparent = false;
          child.material.opacity = 0.8;
          child.material.needsUpdate = true;
        }
      }
    });
  }, [scene]);

  // useFrame((state, delta) => {
  //   if (groupRef.current) {
  //     groupRef.current.rotation.x += delta * 0.2;
  //     groupRef.current.rotation.y += delta * 0.3;
  //   }
  // });

  return (
    <Float speed={2} rotationIntensity={0} floatIntensity={2}>
      {/* 
        We use primitive to mount the loaded scene.
        Using scene directly instead of scene.clone() so animations work correctly.
      */}
      <primitive object={scene} ref={groupRef} scale={1.5} />
    </Float>
  );
}

function AnimatedShape({ role }: { role: Role }) {
  if (role === 'friend') return <Model url="model1/scene.gltf" />;
  if (role === 'foe') return <Model url="model2/scene.gltf" />;
  if (role === 'employer') return <Model url="model3/scene.gltf" />;
  return null;
}

// ----------------------------------------------------
// CAMERA PLACEHOLDERS
// Tweak these positions and targets for each section
// ----------------------------------------------------
const CAMERA_CONFIGS: Record<Role, { position: THREE.Vector3; target: THREE.Vector3 }> = {
  friend: { position: new THREE.Vector3(-2, 0.75, 6), target: new THREE.Vector3(0, 0, 0) },
  foe: { position: new THREE.Vector3(0, 1, 5), target: new THREE.Vector3(0, 0, 0) },
  employer: { position: new THREE.Vector3(0, 1, 6), target: new THREE.Vector3(0, 0, 0) },
};

function CameraRig({ role }: { role: Role }) {
  useFrame((state) => {
    // Smoothly interpolate the camera to the new position
    state.camera.position.lerp(CAMERA_CONFIGS[role].position, 0.05);
    
    // Create a temporary vector to smoothly interpolate the look-at target
    // For simplicity, we just force it to look at the target here, 
    // but you can lerp the target as well if you want smooth turning.
    state.camera.lookAt(CAMERA_CONFIGS[role].target);
  });
  return null;
}

const SECTION_TITLES: Record<Role, string[]> = {
  friend: [
    "WELCOME, FRIEND",
    "GLAD YOU'RE HERE",
    "LET ME SHOW YOU",
    "WHAT I'VE BEEN UP TO"
  ],
  foe: [
    "ACCESS LEVEL: HOSTILE",
    "UNAUTHORIZED ENTITY DETECTED",
    "DEPLOYING DEFENSES",
    "YOU SHOULDN'T BE HERE"
  ],
  employer: [
    "AYMAN SIDQI",
    "Full-stack DEVELOPER",
    "PHOTOGRAPHER",
    "Tech enthusiast",
    "LET'S BUILD SOMETHING",
    "STILL HERE?"
  ]
};

function SectionTitles({ role }: { role: Role }) {
  const titles = SECTION_TITLES[role];
  const [index, setIndex] = useState(0);

  // Reset to first title when switching tabs
  useEffect(() => {
    setIndex(0);
  }, [role]);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % titles.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [titles]);

  // Give each section a slightly different theme color
  const color = role === 'foe' ? '#ef4444' : role === 'employer' ? '#ecc7ae' : '#ffffff';

  return (
    <Billboard follow={true} lockX={false} lockY={false} lockZ={false}>
      <AnimatedText
        text={titles[index]}
        position={[0, 1.5, 0]} // Keep X and Z near 0 so it stays centered above the model
        size={0.1}
        depth={0.15}
        color={color}
        animationSpeed={1.5}
        swirlStrength={2}
      />
    </Billboard>
  );
}

export default function Scene({ role }: { role: Role }) {
  return (
    <>
      <div className="w-full h-full absolute inset-0 -z-10">
        <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 1.5]}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />

          {/* Camera Rig to smoothly transition between your placeholders */}
          <CameraRig role={role} />

          {/* Suspense is required when using useGLTF so React can wait for it to load */}
          <Suspense fallback={null}>
            <AnimatedShape role={role} />
            <SectionTitles role={role} />
          </Suspense>

          {/* Dithering/Noise effect for the enemy section */}
          {role === 'foe' && (
            <EffectComposer>
              <Noise premultiply blendFunction={BlendFunction.ADD} opacity={0.4} />
            </EffectComposer>
          )}
          
          <Environment preset="city" />
          {/* I commented out OrbitControls so it stops spinning and fighting with your custom camera positions. 
              If you still want the user to be able to pan around slightly, you can re-enable it 
              but make sure `autoRotate={false}` and set the `target` programmatically. */}
          {/* <OrbitControls enableZoom={false} enablePan={false} /> */}
        </Canvas>
      </div>
      <Loader containerStyles={{ background: 'transparent' }} />
    </>
  );
}
