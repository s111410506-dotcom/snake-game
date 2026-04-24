import { Room, LeaderboardEntry } from './types';

const rooms = new Map<string, Room>();
const leaderboard: LeaderboardEntry[] = [];

export function createRoom(roomId: string, roomName: string): Room | undefined {
  if (rooms.has(roomId)) {
    return undefined;
  }
  const room: Room = {
    id: roomId,
    name: roomName,
    players: new Map(),
    food: [],
    gameStarted: false,
    createdAt: new Date().toISOString(),
  };
  rooms.set(roomId, room);
  return room;
}

export function getRoom(roomId: string): Room | undefined {
  return rooms.get(roomId);
}

export function deleteRoom(roomId: string): void {
  rooms.delete(roomId);
}

export function getAllRooms(): Room[] {
  return Array.from(rooms.values()).map(room => ({
    ...room,
    players: new Map(Array.from(room.players.entries()).filter(([, p]) => p.snake.length > 0))
  })).filter(r => r.players.size > 0);
}

export function getLeaderboard(): LeaderboardEntry[] {
  return [...leaderboard].sort((a, b) => b.score - a.score).slice(0, 100);
}

export function addToLeaderboard(name: string, score: number): void {
  const entry: LeaderboardEntry = {
    rank: 0,
    playerId: generateId(),
    name,
    score,
    createdAt: new Date().toISOString(),
  };
  leaderboard.push(entry);
  leaderboard.sort((a, b) => b.score - a.score);
  if (leaderboard.length > 100) {
    leaderboard.length = 100;
  }
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}