"use client";

import { useEffect, useState } from "react";

export default function InitialLoader() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // A small delay ensures that everything else (like Framer Motion in Intro) 
    // has a chance to initialize before we remove the loader.
    const timer = setTimeout(() => {
      setMounted(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  if (mounted) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center text-white font-mono transition-opacity duration-500">
      <div className="text-2xl tracking-widest uppercase animate-pulse">
        Hmm...
      </div>
    </div>
  );
}
