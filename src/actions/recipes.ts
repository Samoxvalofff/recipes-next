'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import type { RecipeInput } from '@/types/recipe';
import {
  createRecipeRemote,
  deleteRecipeRemote,
  updateRecipeRemote,
} from '@/lib/recipe-service';

export async function createRecipeAction(input: RecipeInput) {
  const created = await createRecipeRemote(input);
  revalidateTag('recipes', 'max');
  revalidatePath('/');
  return created;
}

export async function updateRecipeAction(id: number, input: Partial<RecipeInput>) {
  const updated = await updateRecipeRemote(id, input);
  revalidateTag('recipes', 'max');
  revalidateTag(`recipe-${id}`, 'max');
  revalidatePath('/');
  revalidatePath(`/recipes/${id}`);
  return updated;
}

export async function deleteRecipeAction(id: number) {
  const deleted = await deleteRecipeRemote(id);
  revalidateTag('recipes', 'max');
  revalidatePath('/');
  return deleted;
}