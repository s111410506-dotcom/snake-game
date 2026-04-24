'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Position, Player, Food, FOOD_TYPES, getSnakeLength } from '@/lib/types';

const GRID_SIZE = 80;
const GAME_SPEED = 125;
const POLL_INTERVAL = 100;

interface RoomInfo {
  id: string;
  name: string;
}

function getFoodConfig(type: string) {
  return FOOD_TYPES.find(f => f.type === type) || FOOD_TYPES[0];
}

export default function SnakeGame() {
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [roomId, setRoomId] = useState<string | null>(null);
  const [rooms, setRooms] = useState<RoomInfo[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [food, setFood] = useState<Food[]>([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [view, setView] = useState<'menu' | 'rooms' | 'game'>('menu');
  const [roomName, setRoomName] = useState('');
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchRooms = useCallback(async () => {
    try {
      const res = await fetch('/api/rooms');
      const data = await res.json();
      setRooms(data);
    } catch (e) { console.error(e); }
  }, []);

  const fetchGameState = useCallback(async () => {
    if (!roomId) return;
    try {
      const res = await fetch(`/api/game/state?roomId=${roomId}`);
      const data = await res.json();
      setPlayers(data.players || []);
      setFood(data.food || []);
      setGameStarted(data.gameStarted || false);
    } catch (e) { console.error(e); }
  }, [roomId]);

  const startPoll = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(fetchGameState, POLL_INTERVAL);
  }, [fetchGameState]);

  const stopPoll = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (view === 'rooms') fetchRooms();
  }, [view, fetchRooms]);

  useEffect(() => {
    if (view === 'game' && roomId) {
      fetchGameState();
      startPoll();
    }
    return () => stopPoll();
  }, [view, roomId, fetchGameState, startPoll, stopPoll]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!playerId || !roomId) return;
      
      let direction = { x: 0, y: 0 };
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W':
          direction = { x: 0, y: -1 };
          break;
        case 'ArrowDown': case 's': case 'S':
          direction = { x: 0, y: 1 };
          break;
        case 'ArrowLeft': case 'a': case 'A':
          direction = { x: -1, y: 0 };
          break;
        case 'ArrowRight': case 'd': case 'D':
          direction = { x: 1, y: 0 };
          break;
        default:
          return;
      }

      fetch('/api/game/move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, playerId, direction }),
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerId, roomId]);

  const createRoom = async () => {
    if (!playerName.trim()) return;
    const name = roomName || `Room ${playerName}'s Room`;
    const res = await fetch('/api/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomName: name }),
    });
    const data = await res.json();
    joinRoom(data.roomId);
  };

  const joinRoom = async (rId: string) => {
    if (!playerName.trim()) return;
    const res = await fetch('/api/rooms/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId: rId, playerName }),
    });
    const data = await res.json();
    setRoomId(rId);
    setPlayerId(data.playerId);
    setView('game');
  };

  const startGame = async () => {
    await fetch('/api/game/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId }),
    });
  };

  const leaveGame = async () => {
    if (playerId && roomId) {
      await fetch('/api/game/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, playerId }),
      });
    }
    setPlayerId(null);
    setRoomId(null);
    setPlayers([]);
    setFood([]);
    setGameStarted(false);
    setView('menu');
  };

  if (view === 'menu') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-900">
        <h1 className="text-4xl font-bold text-green-400 mb-8">Snake</h1>
        <div className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Your name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            className="px-4 py-2 rounded-lg bg-zinc-800 text-white border border-zinc-700"
            maxLength={20}
          />
          <button
            onClick={() => setView('rooms')}
            disabled={!playerName.trim()}
            className="px-6 py-2 rounded-lg bg-green-500 text-black font-bold"
          >
            Play
          </button>
        </div>
        <Link href="/leaderboard" className="mt-8 text-green-400 hover:underline">
          Leaderboard
        </Link>
      </div>
    );
  }

  if (view === 'rooms') {
    return (
      <div className="flex flex-col items-center min-h-screen bg-zinc-900 py-8">
        <h1 className="text-3xl font-bold text-green-400 mb-6">Rooms</h1>
        
        <div className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="Room name (optional)"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            className="px-4 py-2 rounded-lg bg-zinc-800 text-white border border-zinc-700"
            maxLength={30}
          />
          <button
            onClick={createRoom}
            disabled={!playerName.trim()}
            className="px-4 py-2 rounded-lg bg-green-500 text-black font-bold"
          >
            Create
          </button>
        </div>

        <div className="w-full max-w-md">
          {rooms.length === 0 ? (
            <div className="text-zinc-400">No rooms available</div>
          ) : (
            rooms.map((room) => (
              <div
                key={room.id}
                className="flex justify-between items-center px-4 py-3 bg-zinc-800 rounded-lg mb-2"
              >
                <span className="text-white">{room.name}</span>
                <button
                  onClick={() => joinRoom(room.id)}
                  className="px-4 py-1 rounded bg-green-500 text-black font-bold"
                >
                  Join
                </button>
              </div>
            ))
          )}
        </div>

        <button onClick={() => setView('menu')} className="mt-6 text-zinc-400">
          Back
        </button>
      </div>
    );
  }

  const currentPlayer = players.find(p => p.id === playerId);
  const alivePlayers = players.filter(p => !p.isDead);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-900">
      <div className="flex flex-wrap justify-between w-full max-w-2xl mb-4 gap-2">
        <div className="text-white">
          <span className="text-zinc-400">Room: </span>
          {roomId?.slice(0, 6)}
        </div>
        <div className="text-white">
          <span className="text-zinc-400">Alive: </span>
          {alivePlayers.length}/{players.length}
        </div>
        {currentPlayer && (
          <div className="text-white">
            <span className="text-zinc-400">Score: </span>
            <span className="font-bold" style={{ color: currentPlayer.color }}>
              {currentPlayer.score}
            </span>
          </div>
        )}
      </div>

      <div
        className="grid bg-zinc-800 border-2 border-zinc-700"
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          width: 'min(90vw, 640px)',
          height: 'min(90vw, 640px)',
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
          const x = index % GRID_SIZE;
          const y = Math.floor(index / GRID_SIZE);
          
          let cellType: 'empty' | 'head' | 'body' | 'food' = 'empty';
          let cellColor = '';
          let playerColor = '';
          
          for (const player of players) {
            if (player.isDead || player.snake.length === 0) continue;
            if (player.snake[0].x === x && player.snake[0].y === y) {
              cellType = 'head';
              cellColor = player.color;
              playerColor = player.color;
              break;
            }
            for (let i = 1; i < player.snake.length; i++) {
              if (player.snake[i].x === x && player.snake[i].y === y) {
                cellType = 'body';
                cellColor = player.color;
                playerColor = player.color;
                break;
              }
            }
          }
          
          if (cellType === 'empty') {
            for (const f of food) {
              if (f.x === x && f.y === y) {
                cellType = 'food';
                const config = getFoodConfig(f.type);
                cellColor = config.color;
                break;
              }
            }
          }

          return (
            <div
              key={index}
              className={`${
                cellType === 'head' ? 'rounded-sm' : 
                cellType === 'body' ? 'rounded-sm' : 
                cellType === 'food' ? 'rounded-full' : ''
              } ${playerId && players.find(p => p.id === playerId)?.color === cellColor && cellType === 'head' ? 'ring-2 ring-white' : ''}`}
              style={{
                backgroundColor: cellType === 'empty' ? undefined : cellColor,
              }}
            >
              {cellType === 'food' && food.find(f => f.x === x && f.y === y) && (
                <span className="text-[0.5em] leading-none">
                  {getFoodConfig(food.find(f => f.x === x && f.y === y)!.type)!.symbol}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-2 mt-2 text-xs flex-wrap justify-center max-w-2xl">
        {FOOD_TYPES.map(f => (
          <div key={f.type} className="flex items-center gap-1 text-zinc-400">
            <span>{f.symbol}</span>
            <span>+{f.score}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-4 mt-4">
        {!gameStarted ? (
          <button
            onClick={startGame}
            className="px-6 py-2 rounded-lg bg-green-500 text-black font-bold"
          >
            Start Game
          </button>
        ) : (
          <div className="text-green-400">Game in progress!</div>
        )}
        <button
          onClick={leaveGame}
          className="px-6 py-2 rounded-lg bg-zinc-700 text-white"
        >
          Leave
        </button>
      </div>

      <Link href="/leaderboard" className="mt-4 text-green-400 hover:underline">
        Leaderboard
      </Link>
    </div>
  );
}