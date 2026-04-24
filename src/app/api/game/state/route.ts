import { NextRequest, NextResponse } from 'next/server';
import { getRoom, addToLeaderboard } from '@/lib/store';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const roomId = searchParams.get('roomId');
  
  if (!roomId) {
    return NextResponse.json({ error: 'Missing roomId' }, { status: 400 });
  }
  
  const room = getRoom(roomId);
  if (!room) {
    return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  }
  
  const players = Array.from(room.players.values()).map(p => ({
    id: p.id,
    name: p.name,
    snake: p.snake,
    score: p.score,
    color: p.color,
  }));
  
  return NextResponse.json({
    roomId,
    roomName: room.name,
    players,
    food: room.food,
    gameStarted: room.gameStarted,
  });
}