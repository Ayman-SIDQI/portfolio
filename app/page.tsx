"use client";

import { useState, MouseEvent, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Intro from "@/components/Intro";
import Scene from "@/components/Scene";
import Projects from "@/components/Projects";
import Contact from "@/components/Contact";
import AudioPlayer, { AudioPlayerRef } from "@/components/AudioPlayer";
import SteamWidget from "@/components/SteamWidget";
import { ArrowDown, Camera, Quote } from "lucide-react";

type Role = 'friend' | 'foe' | 'employer';

export default function Home() {
  const [introCompleted, setIntroCompleted] = useState(false);
  const [role, setRole] = useState<Role>('friend');
  const mouseXPct = useMotionValue(50); // percentage
  // Smoothing lives here rather than in a CSS transition: the split is driven by
  // transforms, and a `transition-all` on a JS-updated property fights the spring
  // and re-runs on every property, not just the one that moved.
  const smoothXPct = useSpring(mouseXPct, { stiffness: 400, damping: 40, mass: 0.2 });
  const leftScaleX = useTransform(smoothXPct, (v) => v / 100);
  const rightScaleX = useTransform(smoothXPct, (v) => (100 - v) / 100);
  
  const audioRef = useRef<AudioPlayerRef>(null);

  const handleIntroComplete = (selectedRole: Role) => {
    setRole(selectedRole);
    setIntroCompleted(true);
    // Play the soundtrack once the user interacts with the intro
    audioRef.current?.play();
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!introCompleted) return;
    const xPct = (e.clientX / window.innerWidth) * 100;
    mouseXPct.set(xPct);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!introCompleted || !e.touches[0]) return;
    const xPct = (e.touches[0].clientX / window.innerWidth) * 100;
    mouseXPct.set(xPct);
  };

  // Dynamic Hero Content based on role
  const getHeroContent = () => {
    switch (role) {
      case 'foe':
        return {
          title: "Access Level: Hostile",
          subtitle: "Deploying defenses... You shouldn't be here.",
          titleColor: "text-red-500",
        };
      case 'employer':
        return {
          title: "Professional Engineer",
          subtitle: "Delivering scalable, high-quality technical solutions.",
          titleColor: "text-indigo-400",
        };
      case 'friend':
      default:
        return {
          title: "Welcome, friend.",
          subtitle: "Glad you're here. Let me show you what I've been doing recently.",
          titleColor: "text-white",
        };
    }
  };

  const hero = getHeroContent();

  return (
    <main 
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      className="min-h-screen text-white selection:bg-indigo-500/30 font-sans overflow-x-hidden relative"
    >
      <AudioPlayer ref={audioRef} />

      {/* Full-height zellige-pattern backing so the watermark's black never runs out on scroll.
          Hidden below md: at phone widths this clamps to 140px — over a third of the
          screen — and reads as a black stripe under the text rather than a margin. */}
      <div
        className="absolute inset-y-0 left-0 pointer-events-none select-none max-md:hidden"
        style={{
          zIndex: -11,
          width: "clamp(140px, 28vw, 420px)",
          backgroundColor: "#000000",
          backgroundImage: "url('/zellige.svg')",
          backgroundSize: "200px 100px", // tile scale — smaller = denser pattern
          backgroundRepeat: "repeat",
        }}
        aria-hidden="true"
      />

      {/* keep_moving watermark — fixed to viewport so it follows you as you scroll, behind all content & 3D scenes */}
      <div
        className="fixed bottom-0 left-0 pointer-events-none select-none"
        style={{ zIndex: -10 }}
        aria-hidden="true"
      >
        {/* Width is set by class rather than by the style prop so it can vary per
            breakpoint — the base value is the same clamp as before, so md+ is
            untouched. On phones the mark goes bigger (otherwise the face and the
            lettering are unreadable) and is masked out from the bottom-left
            corner, so it dissolves into the page instead of ending in the hard
            rectangle edge that the zellige band used to have to hide. */}
        <Image
          src="/keep_moving.png"
          alt=""
          width={1122}
          height={1392}
          sizes="(max-width: 767px) 56vw, 420px"
          priority
          className="h-auto w-[clamp(140px,28vw,420px)] max-md:w-[56vw] max-md:opacity-1 max-md:[mask-image:radial-gradient(125%_100%_at_0%_100%,#000_42%,transparent_88%)]"
          style={{
            // opacity: 0.25,
            filter: "grayscale(30%)",
          }}
        />
      </div>

      {/* Split Background Layers */}
      <div className="absolute inset-0 pointer-events-none -z-20 overflow-hidden">
        <motion.div 
          className="absolute inset-y-0 left-0 w-full origin-left bg-black will-change-transform"
          style={{ scaleX: leftScaleX }}
        />
        <motion.div 
          className="absolute inset-y-0 right-0 w-full origin-right bg-gradient-to-r from-[#ecc7ae] to-[#494128] will-change-transform"
          style={{ scaleX: rightScaleX }}
        />
      </div>

      <AnimatePresence>
        {!introCompleted && (
          <Intro key="intro" onComplete={handleIntroComplete} />
        )}
      </AnimatePresence>

      {/* Main Portfolio Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: introCompleted ? 1 : 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className={`relative ${introCompleted ? "pointer-events-auto" : "pointer-events-none h-screen overflow-hidden"}`}
      >
        {/* Hero Section with 3D Canvas */}
        <section className="relative h-screen max-md:h-[100svh] flex flex-col items-center justify-center">
          {/* The Scene component acts as a background */}
          <div className="absolute inset-0 z-0">
            {introCompleted && <Scene role={role} />}
          </div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="absolute bottom-12 z-10 animate-bounce mix-blend-difference text-white"
          >
            <ArrowDown size={32} />
          </motion.div>
        </section>

        {/* Friend-Only Bento Box Section */}
        {role === 'friend' && (
          <section className="relative z-10 py-12 md:py-24 px-4 sm:px-6 max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 sm:mb-8 text-white tracking-widest text-center">
                Personal Space
              </h2>
              
              {/* Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 auto-rows-[minmax(220px,auto)]">
                
                {/* Photography Widget (Spans 2 columns on desktop) */}
                <div className="md:col-span-2 row-span-1 md:row-span-2 bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl overflow-hidden relative group backdrop-blur-md p-5 sm:p-8 flex flex-col min-h-[260px] md:min-h-0">
                  <h3 className="text-lg sm:text-xl font-bold text-white/50 uppercase tracking-widest mb-4">Photography</h3>
                  {/* photo.JPG is a portrait shot (EXIF-rotated; the optimizer serves
                      it 640x1140). The landscape frame is fine on desktop where the
                      tile is two columns wide, but on a phone it cropped the alley
                      down to a thin horizontal band. Below md it becomes a 4:5
                      portrait frame instead, so the photo is shown as shot. */}
                  <div className="flex-1 rounded-xl bg-black/40 border border-white/5 flex items-center justify-center relative overflow-hidden min-h-[180px] max-md:flex-none max-md:w-full max-md:min-h-0 max-md:aspect-[4/5]">
                    <Image src="/photo.JPG" alt="ChefChaouen" fill sizes="(max-width: 767px) 92vw, 640px" className="object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                    {/* Mobile-only caption: the frame is large enough here to carry one. */}
                    <div className="hidden max-md:flex absolute inset-x-0 bottom-0 items-center gap-2 px-4 pb-4 pt-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                      <Camera size={14} className="text-white/70 shrink-0" />
                      <span className="text-xs font-bold uppercase tracking-widest text-white/90">Chefchaouen</span>
                    </div>
                  </div>
                </div>

                {/* Now Playing Widget - Live Steam Data */}
                <SteamWidget />

                {/* Quote Board Widget */}
                <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-8 backdrop-blur-md flex flex-col relative overflow-hidden group">
                  <Quote size={100} className="absolute -top-4 -right-4 text-white/5 rotate-12 transition-transform duration-500 group-hover:scale-110" />
                  
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-xs font-bold tracking-widest uppercase text-white/50">Fav Quote </span>
                  </div>
                  
                  <div className="flex-1 flex flex-col justify-center">
                    <p className="text-base sm:text-lg md:text-xl text-white font-medium italic leading-relaxed relative z-10">
                      "If you have Socialism without Capitalism, it becomes Communism. If you have Capitalism without Socialism, it becomes Fascism."
                    </p>
                    <p className="text-zinc-500 mt-4 text-xs sm:text-sm font-bold uppercase tracking-wider relative z-10">— CHkon 3rf</p>
                  </div>
                </div>

              </div>
            </motion.div>
          </section>
        )}

        {/* Projects Section */}
        <div className="relative z-10">
          <Projects role={role} />
        </div>

        {/* Contact Section */}
        <div className="relative z-10">
          <Contact />
        </div>

        {/* Footer with Social Links */}
        <footer className="relative z-10 py-8 border-t border-white/10 flex flex-col items-center gap-6 bg-black/20 backdrop-blur-md">
          <div className="flex gap-6 items-center">
            {/* GitHub */}
            <a href="https://github.com/Ayman-SIDQI/" target="_blank" rel="noopener noreferrer" className="p-3 bg-white/5 rounded-full hover:bg-white/20 hover:text-white transition-colors text-zinc-400 group" title="GitHub">
              <svg className="group-hover:scale-110 transition-transform" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.604-3.369-1.342-3.369-1.342-.454-1.154-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836a9.59 9.59 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
              </svg>
            </a>
            {/* X (Twitter) */}
            <a href="https://x.com/AymanRTFM" target="_blank" rel="noopener noreferrer" className="p-3 bg-white/5 rounded-full hover:bg-white/20 hover:text-white transition-colors text-zinc-400 group" title="X (Twitter)">
              <svg className="group-hover:scale-110 transition-transform" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/>
              </svg>
            </a>
            {/* LinkedIn */}
            <a href="https://linkedin.com/in/vice-asid/" target="_blank" rel="noopener noreferrer" className="p-3 bg-white/5 rounded-full hover:bg-white/20 hover:text-[#0A66C2] transition-colors text-zinc-400 group" title="LinkedIn">
              <svg className="group-hover:scale-110 transition-transform" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
            </a>
          </div>
          <p className="text-white/40 text-sm tracking-wide">
            Created and lazily maintained with love in the big {new Date().getFullYear()} .
          </p>
        </footer>
      </motion.div>
    </main>
  );
}