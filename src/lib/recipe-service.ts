import type { Recipe, RecipeInput, RecipesApiResponse } from '@/types/recipe';
import { DUMMYJSON_RECIPES_URL } from '@/lib/server-only-guard';

export async function fetchRecipes(params: {
  limit?: number;
  skip?: number;
  q?: string;
}): Promise<RecipesApiResponse> {
  const limit = params.limit ?? 9;
  const skip = params.skip ?? 0;
  const q = params.q?.trim();

  const url = q
    ? `${DUMMYJSON_RECIPES_URL}/search?q=${encodeURIComponent(q)}&limit=${limit}&skip=${skip}`
    : `${DUMMYJSON_RECIPES_URL}?limit=${limit}&skip=${skip}`;

  const res = await fetch(url, {
    next: { revalidate: 60, tags: ['recipes'] },
  });

  if (!res.ok) {
    throw new Error(`DummyJSON error: ${res.status}`);
  }

  return res.json();
}

export async function fetchRecipeById(id: number): Promise<Recipe> {
  const res = await fetch(`${DUMMYJSON_RECIPES_URL}/${id}`, {
    next: { revalidate: 120, tags: ['recipes', `recipe-${id}`] },
  });

  if (!res.ok) {
    throw new Error(`Recipe ${id} not found (${res.status})`);
  }

  return res.json();
}

export async function createRecipeRemote(data: RecipeInput): Promise<Recipe> {
  const res = await fetch(`${DUMMYJSON_RECIPES_URL}/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Failed to create recipe: ${res.status}`);
  }

  return res.json();
}

export async function updateRecipeRemote(
  id: number,
  data: Partial<RecipeInput>
): Promise<Recipe> {
  const res = await fetch(`${DUMMYJSON_RECIPES_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Failed to update recipe: ${res.status}`);
  }

  return res.json();
}

export async function deleteRecipeRemote(
  id: number
): Promise<{ id: number; isDeleted: boolean }> {
  const res = await fetch(`${DUMMYJSON_RECIPES_URL}/${id}`, {
    method: 'DELETE',
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Failed to delete recipe: ${res.status}`);
  }

  return res.json();
}