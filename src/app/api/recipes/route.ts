import { NextRequest, NextResponse } from 'next/server';
import { createRecipeRemote, fetchRecipes } from '@/lib/recipe-service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Number(searchParams.get('limit') ?? 9);
    const skip = Number(searchParams.get('skip') ?? 0);
    const q = searchParams.get('q') ?? undefined;

    const data = await fetchRecipes({ limit, skip, q });
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const created = await createRecipeRemote(body);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid payload';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}