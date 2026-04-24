import { NextRequest, NextResponse } from 'next/server';
import { updatePlayerDirection } from '@/lib/game';
import { getRoom } from '@/lib/store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomId, playerId, direction } = body;
    
    if (!roomId || !playerId || !direction) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    const room = getRoom(roomId);
    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }
    
    const player = room.players.get(playerId);
    if (!player) {
      return NextResponse.json({ error: 'Player not found' }, { status: 404 });
    }
    
    updatePlayerDirection(room, playerId, direction);
    
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}