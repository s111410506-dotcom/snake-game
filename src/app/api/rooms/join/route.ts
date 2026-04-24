import { NextRequest, NextResponse } from 'next/server';
import { generateId } from '@/lib/game';
import { getRoom } from '@/lib/store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomId, playerName } = body;
    
    if (!roomId || !playerName) {
      return NextResponse.json({ error: 'Missing roomId or playerName' }, { status: 400 });
    }
    
    let room = getRoom(roomId);
    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }
    
    const playerId = generateId();
    const player = {
      id: playerId,
      name: playerName,
      snake: [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }],
      score: 0,
      color: '#22c55e',
      isDead: false,
    };
    
    room.players.set(playerId, player);
    
    return NextResponse.json({
      playerId,
      roomId,
      playerName,
      playerCount: room.players.size,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}