"use client";

import { useRef, Suspense, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, useGLTF, useAnimations, Billboard, Loader, useEnvironment, useFont } from "@react-three/drei";
import { EffectComposer, Noise } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import AnimatedText from "./AnimatedText";

type Role = 'friend' | 'foe' | 'employer';

const MODEL_URLS: Record<Role, string> = {
  friend: '/models/friend.e61b9d939f17.glb',
  foe: '/models/foe.5086ef354bc5.glb',
  employer: '/models/employer.631edfe0009a.glb',
};

export function preloadScene(role: Role) {
  useGLTF.preload(MODEL_URLS[role]);
  useEnvironment.preload({ files: "/environments/city.7afe4c2f9700.hdr" });
  useFont.preload("/fonts/helvetiker_bold.typeface.bd68159ee0b8.json");
}

function Model({ url }: { url: string }) {
  const { scene, animations } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);
  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    // Play the first animation if it exists
    if (animations && animations.length > 0) {
      const actionName = animations[0].name;
      const action = actions[actionName];
      action?.play();
      return () => { action?.stop(); };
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

  return (
    <Float speed={2} rotationIntensity={0} floatIntensity={2}>
      <primitive object={scene} ref={groupRef} scale={1.5} />
    </Float>
  );
}

function AnimatedShape({ role }: { role: Role }) {
  return <Model url={MODEL_URLS[role]} />;
}

// Desktop Camera Configs
const DESKTOP_CAMERA_CONFIGS: Record<Role, { position: THREE.Vector3; target: THREE.Vector3 }> = {
  friend: { position: new THREE.Vector3(-2, 0.75, 6), target: new THREE.Vector3(0, 0, 0) },
  foe: { position: new THREE.Vector3(0, 1, 5), target: new THREE.Vector3(0, 0, 0) },
  employer: { position: new THREE.Vector3(0, 1, 6), target: new THREE.Vector3(0, 0, 0) },
};

// Mobile Camera Configs (centered & pushed back for portrait viewports)
const MOBILE_CAMERA_CONFIGS: Record<Role, { position: THREE.Vector3; target: THREE.Vector3 }> = {
  friend: { position: new THREE.Vector3(0, 0.8, 8.5), target: new THREE.Vector3(0, 0, 0) },
  foe: { position: new THREE.Vector3(0, 0.9, 7.5), target: new THREE.Vector3(0, 0, 0) },
  employer: { position: new THREE.Vector3(0, 0.9, 8.0), target: new THREE.Vector3(0, 0, 0) },
};

function CameraRig({ role }: { role: Role }) {
  const { size } = useThree();
  const isMobile = size.width < 768;
  const targetConfig = isMobile ? MOBILE_CAMERA_CONFIGS[role] : DESKTOP_CAMERA_CONFIGS[role];
  // The lerp is asymptotic, so without this it keeps recomputing a matrix every
  // frame forever for sub-millimetre corrections nobody can see.
  const arrived = useRef(false);

  useFrame((state) => {
    if (arrived.current) return;

    state.camera.position.lerp(targetConfig.position, 0.05);
    state.camera.lookAt(targetConfig.target);

    if (state.camera.position.distanceToSquared(targetConfig.position) < 1e-6) {
      state.camera.position.copy(targetConfig.position);
      state.camera.lookAt(targetConfig.target);
      arrived.current = true;
    }
  });

  useEffect(() => {
    arrived.current = false;
  }, [targetConfig]);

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

function SectionTitles({ role, paused }: { role: Role; paused: boolean }) {
  const titles = SECTION_TITLES[role];
  const [index, setIndex] = useState(0);
  const { size } = useThree();
  const isMobile = size.width < 768;

  useEffect(() => {
    // No point cycling titles (and rebuilding letters) while the canvas isn't
    // being drawn — the swap would just queue up work for the next repaint.
    if (paused) return;

    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % titles.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [titles, paused]);

  const color = role === 'foe' ? '#ef4444' : role === 'employer' ? '#ecc7ae' : '#ffffff';

  return (
    <Billboard follow={true} lockX={false} lockY={false} lockZ={false}>
      <AnimatedText
        text={titles[index]}
        position={[0, isMobile ? 1.8 : 1.5, 0]}
        size={isMobile ? 0.065 : 0.1}
        depth={0.15}
        color={color}
        animationSpeed={1.5}
        swirlStrength={2}
      />
    </Billboard>
  );
}

export default function Scene({ role, running = true }: { role: Role; running?: boolean }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  // The hero canvas sits behind a long scrolling page. Left on `always` it keeps
  // rendering a full PBR scene at 60fps while the user reads the sections below.
  const [isVisible, setIsVisible] = useState(true);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);
  const active = isVisible && isDocumentVisible;

  useEffect(() => {
    const update = () => setIsDocumentVisible(document.visibilityState === "visible");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={wrapperRef} className="w-full h-full absolute inset-0 -z-10">
        <Canvas
          camera={{ position: [0, 0, 5], fov: 45 }}
          dpr={[1, 1.5]}
          frameloop={active ? (running ? "always" : "demand") : "never"}
          performance={{ min: 0.5 }}
        >
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />

          {/* Camera Rig to smoothly transition between your placeholders */}
          <CameraRig role={role} />

          {/* Suspense is required when using useGLTF so React can wait for it to load */}
          <Suspense fallback={null}>
            <AnimatedShape role={role} />
          </Suspense>
          <Suspense fallback={null}>
            <SectionTitles key={role} role={role} paused={!active || !running} />
          </Suspense>

          {/* Dithering/Noise effect for the enemy section */}
          {role === 'foe' && (
            <EffectComposer>
              <Noise premultiply blendFunction={BlendFunction.ADD} opacity={0.4} />
            </EffectComposer>
          )}
          
          <Suspense fallback={null}>
            <Environment files="/environments/city.7afe4c2f9700.hdr" />
          </Suspense>
          {/* I commented out OrbitControls so it stops spinning and fighting with your custom camera positions. 
              If you still want the user to be able to pan around slightly, you can re-enable it 
              but make sure `autoRotate={false}` and set the `target` programmatically. */}
          {/* <OrbitControls enableZoom={false} enablePan={false} /> */}
        </Canvas>
      </div>
      {running && <Loader containerStyles={{ background: 'transparent' }} />}
    </>
  );
}
