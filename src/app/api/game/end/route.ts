import { NextRequest, NextResponse } from 'next/server';
import { getRoom, addToLeaderboard } from '@/lib/store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomId, playerId } = body;
    
    if (!roomId || !playerId) {
      return NextResponse.json({ error: 'Missing roomId or playerId' }, { status: 400 });
    }
    
    const room = getRoom(roomId);
    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }
    
    const player = room.players.get(playerId);
    if (player && player.score > 0) {
      addToLeaderboard(player.name, player.score);
    }
    
    room.players.delete(playerId);
    
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}