import { NextRequest, NextResponse } from 'next/server';
import { movePlayers, updatePlayerDirection, generateInitialFood } from '@/lib/game';
import { getRoom, createRoom, addToLeaderboard } from '@/lib/store';

const activeGameLoops = new Map<string, ReturnType<typeof setInterval>>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomId } = body;
    
    if (!roomId) {
      return NextResponse.json({ error: 'Missing roomId' }, { status: 400 });
    }
    
    const room = getRoom(roomId);
    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }
    
    if (room.players.size === 0) {
      return NextResponse.json({ error: 'No players in room' }, { status: 400 });
    }
    
    room.food = generateInitialFood();
    
    room.gameStarted = true;
    
    if (activeGameLoops.has(roomId)) {
      clearInterval(activeGameLoops.get(roomId));
    }
    
    const gameLoop = setInterval(() => {
      const currentRoom = getRoom(roomId);
      if (!currentRoom || !currentRoom.gameStarted) {
        clearInterval(gameLoop);
        activeGameLoops.delete(roomId);
        return;
      }
      
      if (currentRoom.players.size === 0) {
        clearInterval(gameLoop);
        activeGameLoops.delete(roomId);
        currentRoom.gameStarted = false;
        return;
      }
      
      movePlayers(currentRoom);
      
      let allDead = true;
      for (const player of currentRoom.players.values()) {
        if (!player.isDead) {
          allDead = false;
          break;
        }
      }
      
      if (allDead) {
        clearInterval(gameLoop);
        activeGameLoops.delete(roomId);
        currentRoom.gameStarted = false;
      }
    }, 125);
    
    activeGameLoops.set(roomId, gameLoop);
    
    return NextResponse.json({ 
      success: true, 
      gameStarted: true,
      playerCount: room.players.size,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}