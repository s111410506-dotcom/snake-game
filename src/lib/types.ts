export interface Position {
  x: number;
  y: number;
}

export interface Food {
  x: number;
  y: number;
  type: FoodType;
}

export type FoodType = 'apple' | 'cherry' | 'orange' | 'grape' | 'diamond';

export interface FoodConfig {
  type: FoodType;
  score: number;
  color: string;
  symbol: string;
  probability: number;
}

export const FOOD_TYPES: FoodConfig[] = [
  { type: 'apple', score: 10, color: '#ef4444', symbol: '🍎', probability: 0.4 },
  { type: 'cherry', score: 20, color: '#ec4899', symbol: '🍒', probability: 0.25 },
  { type: 'orange', score: 30, color: '#f97316', symbol: '🍊', probability: 0.2 },
  { type: 'grape', score: 50, color: '#a855f7', symbol: '🍇', probability: 0.1 },
  { type: 'diamond', score: 100, color: '#22d3ee', symbol: '💎', probability: 0.05 },
];

export function pickRandomFoodType(): FoodType {
  const r = Math.random();
  let cumulative = 0;
  for (const food of FOOD_TYPES) {
    cumulative += food.probability;
    if (r < cumulative) return food.type;
  }
  return 'apple';
}

export interface Player {
  id: string;
  name: string;
  snake: Position[];
  score: number;
  color: string;
  direction?: Position;
  nextDirection?: Position;
  isDead: boolean;
}

export function getSnakeLength(score: number): number {
  return 3 + Math.floor(score / 50);
}

export interface Room {
  id: string;
  name: string;
  players: Map<string, Player>;
  food: Food[];
  gameStarted: boolean;
  createdAt: string;
}

export interface Room {
  id: string;
  name: string;
  players: Map<string, Player>;
  food: Food[];
  gameStarted: boolean;
  createdAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  playerId: string;
  name: string;
  score: number;
  createdAt: string;
}

export interface GameState {
  playerId: string;
  playerName: string;
  score: number;
  gameOver: boolean;
  direction: Position;
  nextDirection: Position;
}

export interface GameStartResponse {
  roomId: string;
  playerId: string;
  players: Player[];
  food: Food[];
  gameStarted: boolean;
}

export interface MoveResponse {
  players: Player[];
  food: Food[];
  gameOver: boolean;
  ateFood: boolean;
}