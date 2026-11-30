"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface AudioPlayerRef {
  play: () => void;
}

const AudioPlayer = forwardRef<AudioPlayerRef>((props, ref) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useImperativeHandle(ref, () => ({
    play: () => {
      if (audioRef.current) {
        audioRef.current.volume = 0.5; // Set default volume to 50%
        audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch((err) => {
          console.warn("Audio play blocked by browser:", err);
        });
      }
    }
  }));

  const toggleMute = () => {
    if (audioRef.current) {
      const newMutedState = !audioRef.current.muted;
      audioRef.current.muted = newMutedState;
      setIsMuted(newMutedState);
    }
  };

  return (
    <>
      <audio 
        ref={audioRef} 
        src="/soundtrack.mp3" 
        loop
        preload="none"
      />
      
      <AnimatePresence>
        {isPlaying && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={toggleMute}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 p-2.5 sm:p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-colors shadow-lg group"
            aria-label={isMuted ? "Unmute soundtrack" : "Mute soundtrack"}
          >
            {isMuted ? (
              <VolumeX size={24} className="text-zinc-400 group-hover:text-white transition-colors" />
            ) : (
              <Volume2 size={24} className="text-indigo-400 group-hover:text-indigo-300 transition-colors" />
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
});

AudioPlayer.displayName = "AudioPlayer";

export default AudioPlayer;
