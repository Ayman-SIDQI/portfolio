"use client";

import { useEffect, useState } from "react";
import { Music } from "lucide-react";

interface SteamData {
  gameName: string;
  playtimeHours: number;
  mocked?: boolean;
  error?: boolean;
}

export default function SteamWidget() {
  const [data, setData] = useState<SteamData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSteamData() {
      try {
        const res = await fetch("/api/steam");
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error("Failed to fetch steam data:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchSteamData();
  }, []);

  // Use a pseudo-random looking progress bar based on playtime modulo to make it dynamic
  const progressPercent = data ? Math.min(100, Math.max(10, (data.playtimeHours % 100))) : 70;
  const blocks = Math.floor(progressPercent / 10);
  const empty = 10 - blocks;
  const progressBar = "█".repeat(blocks) + "░".repeat(empty);

  return (
    <div className="bg-black/60 border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-8 backdrop-blur-md flex flex-col justify-between h-full min-h-[220px]">
      <div className="flex items-center gap-3 mb-4 sm:mb-6">
        <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center">
          <Music size={16} className="text-indigo-400" />
        </div>
        <span className="text-xs font-bold tracking-widest uppercase text-indigo-400">
          Now Playing {data?.mocked && ""}
        </span>
      </div>
      
      <div>
        {loading ? (
          <div className="animate-pulse flex flex-col gap-3 mb-6">
            <div className="h-8 bg-white/10 rounded w-3/4"></div>
            <div className="h-4 bg-white/10 rounded w-1/2"></div>
          </div>
        ) : (
          <>
            <h4 className="text-xl sm:text-2xl font-bold text-white mb-2 truncate" title={data?.gameName}>
              {data?.gameName || "Unknown Game"}
            </h4>
            <p className="text-xs sm:text-sm text-zinc-400 mb-4 sm:mb-6 font-mono">
              {data?.playtimeHours || 0} hours playtime
            </p>
          </>
        )}
        
        {/* CSS Progress Bar */}
        <div className="w-full">
          <div className="flex justify-between text-[10px] text-zinc-500 font-mono mb-2">
            <span>PROGRESS</span>
            <span>{loading ? "--" : `${progressPercent}%`}</span>
          </div>
          <div className="text-indigo-400/80 font-mono text-xs sm:text-sm tracking-widest overflow-hidden whitespace-nowrap">
            {loading ? "░░░░░░░░░░" : progressBar}
          </div>
        </div>
      </div>
    </div>
  );
}
