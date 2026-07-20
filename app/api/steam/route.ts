import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.STEAM_API_KEY;
  const steamId = process.env.STEAM_ID;

  if (!apiKey || !steamId) {
    // If credentials aren't provided, return mock data safely
    return NextResponse.json({
      gameName: "Clair Obscur",
      playtimeHours: 101,
      mocked: true,
    });
  }

  try {
    const res = await fetch(
      `http://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v0001/?key=${apiKey}&steamid=${steamId}&format=json`,
      { next: { revalidate: 3600 } } // Cache for 1 hour
    );

    if (!res.ok) {
      throw new Error(`Steam API responded with status: ${res.status}`);
    }

    const data = await res.json();
    
    const games = data.response.games;
    
    if (!games || games.length === 0) {
      return NextResponse.json({
        gameName: "Touching Grass",
        playtimeHours: 0,
      });
    }

    // Get the most recently played game (first in array usually)
    const recentGame = games[0];
    const playtimeHours = Math.round(recentGame.playtime_forever / 60);

    return NextResponse.json({
      gameName: recentGame.name,
      playtimeHours: playtimeHours,
    });
  } catch (error) {
    console.error("Steam API Error:", error);
    // Fallback on error
    return NextResponse.json({
      gameName: "Unknown Error",
      playtimeHours: 0,
      error: true
    }, { status: 500 });
  }
}
