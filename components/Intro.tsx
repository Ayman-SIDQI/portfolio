"use client";

import { motion } from "framer-motion";

interface IntroProps {
  onComplete: (role: 'friend' | 'foe' | 'employer') => void;
}

export default function Intro({ onComplete }: IntroProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white font-mono"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
      transition={{ duration: 1, ease: "easeInOut" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 1 }}
        className="text-center px-4 w-full max-w-2xl mx-auto"
      >
        <h1 className="text-2xl sm:text-4xl md:text-6xl mb-8 sm:mb-12 tracking-widest uppercase">
          Are you a friend or a foe...
        </h1>
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-stretch sm:items-center w-full max-w-xs sm:max-w-none mx-auto">
          <motion.button
            whileHover={{ scale: 1.05, textShadow: "0px 0px 8px rgb(255,255,255)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onComplete('friend')}
            className="w-full sm:w-auto px-6 sm:px-8 py-3.5 border border-white/30 hover:border-white transition-colors uppercase tracking-widest text-base sm:text-lg rounded-lg sm:rounded-none"
          >
            Friend
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05, textShadow: "0px 0px 8px rgb(255,0,0)", borderColor: "rgb(255,0,0)", color: "rgb(255,0,0)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onComplete('foe')}
            className="w-full sm:w-auto px-6 sm:px-8 py-3.5 border border-white/30 transition-colors uppercase tracking-widest text-base sm:text-lg hover:text-red-500 hover:border-red-500 rounded-lg sm:rounded-none"
          >
            Foe
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05, textShadow: "0px 0px 8px rgba(44, 247, 8, 1)", borderColor: "rgba(0, 255, 26, 0.76)", color: "rgba(0, 255, 0, 1)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onComplete('employer')}
            className="w-full sm:w-auto px-6 sm:px-8 py-3.5 border border-white/30 transition-colors uppercase tracking-widest text-base sm:text-lg hover:text-emerald-400 hover:border-emerald-400 rounded-lg sm:rounded-none"
          >
            Employer
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
