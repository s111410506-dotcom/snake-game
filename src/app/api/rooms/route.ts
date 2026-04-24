import { NextRequest, NextResponse } from 'next/server';
import { generateId, createRandomPosition } from '@/lib/game';
import { createRoom, getAllRooms } from '@/lib/store';

export async function GET() {
  const rooms = getAllRooms();
  return NextResponse.json(rooms.map(room => ({
    id: room.id,
    name: room.name,
    playerCount: room.players.size,
    createdAt: room.createdAt,
  })));
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomName } = body;
    
    const roomId = generateId();
    const name = roomName || `Room ${roomId.slice(0, 4)}`;
    
    createRoom(roomId, name);
    
    return NextResponse.json({ roomId, name });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}