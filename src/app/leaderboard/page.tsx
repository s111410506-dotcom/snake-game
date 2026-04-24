'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { LeaderboardEntry } from '@/lib/types';

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/leaderboard')
      .then((res) => res.json())
      .then((data) => {
        setEntries(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col items-center min-h-screen bg-zinc-900 py-8">
      <h1 className="text-4xl font-bold text-yellow-400 mb-8">🏆 Leaderboard</h1>

      {loading ? (
        <div className="text-white">Loading...</div>
      ) : entries.length === 0 ? (
        <div className="text-zinc-400">No scores yet. Be the first!</div>
      ) : (
        <div className="w-full max-w-md">
          <div className="grid grid-cols-4 gap-4 text-zinc-400 font-bold mb-4 px-4">
            <div className="text-center">Rank</div>
            <div className="text-left">Player</div>
            <div className="text-right">Score</div>
            <div className="text-right">Date</div>
          </div>

          {entries.map((entry, index) => (
            <div
              key={entry.playerId || index}
              className={`grid grid-cols-4 gap-4 px-4 py-3 rounded-lg ${
                index < 3
                  ? index === 0
                    ? 'bg-yellow-500/20'
                    : index === 1
                    ? 'bg-zinc-400/20'
                    : 'bg-amber-700/20'
                  : 'bg-zinc-800'
              }`}
            >
              <div className="text-center">
                {index === 0 ? (
                  '🥇'
                ) : index === 1 ? (
                  '🥈'
                ) : index === 2 ? (
                  '🥉'
                ) : (
                  <span className="text-zinc-400">{index + 1}</span>
                )}
              </div>
              <div className="text-white font-medium">{entry.name}</div>
              <div className="text-right text-green-400 font-bold">{entry.score}</div>
              <div className="text-right text-zinc-400 text-sm">
                {new Date(entry.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      <Link href="/" className="mt-8 px-6 py-2 rounded-lg bg-green-500 text-black font-bold hover:bg-green-400">
        Play Now
      </Link>
    </div>
  );
}