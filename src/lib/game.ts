import { Position, Player, Room, Food, FoodType, pickRandomFoodType, FOOD_TYPES, getSnakeLength } from './types';

const GRID_SIZE = 80;

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export function createRandomPosition(exclude: Position[] = []): Position {
  let position: Position;
  let attempts = 0;
  do {
    position = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    attempts++;
  } while (
    attempts < 100 &&
    exclude.some((p) => p.x === position.x && p.y === position.y)
  );
  return position!;
}

export function createInitialSnake(): Position[] {
  const startX = Math.floor(GRID_SIZE / 2);
  const startY = Math.floor(GRID_SIZE / 2);
  return [
    { x: startX, y: startY },
    { x: startX - 1, y: startY },
    { x: startX - 2, y: startY },
  ];
}

export function isValidDirection(newDir: Position, currentDir: Position): boolean {
  return !(newDir.x === -currentDir.x && newDir.y === -currentDir.y);
}

export function createRoom(roomId: string, roomName: string): Room {
  return {
    id: roomId,
    name: roomName,
    players: new Map(),
    food: [],
    gameStarted: false,
    createdAt: new Date().toISOString(),
  };
}

export function addPlayerToRoom(room: Room, playerId: string, playerName: string, color: string): Player {
  const player: Player = {
    id: playerId,
    name: playerName,
    snake: createInitialSnake(),
    score: 0,
    color,
    isDead: false,
  };
  room.players.set(playerId, player);
  return player;
}

export function movePlayers(room: Room): { players: Player[], food: Food[], gameOver: boolean } {
  let gameOver = false;
  
  for (const [playerId, player] of room.players) {
    if (player.isDead) continue;
    
    const head = player.snake[0];
    const newDir = player.nextDirection || player.direction || { x: 1, y: 0 };
    
    const newHead = {
      x: (head.x + newDir.x + GRID_SIZE) % GRID_SIZE,
      y: (head.y + newDir.y + GRID_SIZE) % GRID_SIZE,
    };

    player.direction = newDir;
    player.nextDirection = newDir;

    let killedBy: string | null = null;
    
    for (const [killerId, otherPlayer] of room.players) {
      if (otherPlayer.id === playerId || otherPlayer.isDead) continue;
      
      for (const seg of otherPlayer.snake) {
        if (seg.x === newHead.x && seg.y === newHead.y) {
          killedBy = killerId;
          break;
        }
      }
      if (killedBy) break;
    }

    if (killedBy) {
      const killer = room.players.get(killedBy);
      if (killer) {
        killer.score += player.score;
      }
      player.snake = [];
      player.isDead = true;
      gameOver = true;
      continue;
    }

    player.snake = [newHead, ...player.snake];

    const ateFoodIndex = room.food.findIndex(f => f.x === newHead.x && f.y === newHead.y);
    if (ateFoodIndex !== -1) {
      const food = room.food[ateFoodIndex];
      const config = FOOD_TYPES.find(f => f.type === food.type);
      if (config) {
        player.score += config.score;
      }
      room.food.splice(ateFoodIndex, 1);
      
      while (room.food.length < 10) {
        room.food.push({
          x: Math.floor(Math.random() * GRID_SIZE),
          y: Math.floor(Math.random() * GRID_SIZE),
          type: pickRandomFoodType(),
        });
      }
    } else {
      const targetLength = getSnakeLength(player.score);
      while (player.snake.length > targetLength) {
        player.snake.pop();
      }
    }
  }

  return {
    players: Array.from(room.players.values()),
    food: room.food,
    gameOver,
  };
}

export function getPlayersState(room: Room): Player[] {
  return Array.from(room.players.values());
}

export function updatePlayerDirection(room: Room, playerId: string, direction: Position): boolean {
  const player = room.players.get(playerId);
  if (!player) return false;
  
  const currentDir = player.nextDirection || player.direction || { x: 1, y: 0 };
  if (isValidDirection(direction, currentDir)) {
    player.nextDirection = direction;
  }
  return true;
}

export function generateInitialFood(): Food[] {
  const food: Food[] = [];
  for (let i = 0; i < 10; i++) {
    food.push({
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
      type: pickRandomFoodType(),
    });
  }
  return food;
}