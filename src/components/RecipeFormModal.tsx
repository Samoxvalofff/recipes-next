'use client';

import { useState, useEffect, useTransition, type FormEvent } from 'react';
import type { Recipe, RecipeInput } from '@/types/recipe';
import { createRecipeAction, updateRecipeAction } from '@/actions/recipes';
import { useRecipesStore } from '@/store/useRecipesStore';

interface RecipeFormModalProps {
  isOpen: boolean;
  editingRecipe: Recipe | null;
  onClose: () => void;
  onMutationError: (msg: string) => void;
}

export function RecipeFormModal({
  isOpen,
  editingRecipe,
  onClose,
  onMutationError,
}: RecipeFormModalProps) {
  const [name, setName] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [prepTimeMinutes, setPrepTimeMinutes] = useState('20');
  const [ingredientsText, setIngredientsText] = useState('');
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const addLocalCreated = useRecipesStore((s) => s.addLocalCreated);
  const upsertOverride = useRecipesStore((s) => s.upsertOverride);

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecipe) {
      setName(editingRecipe.name);
      setCuisine(editingRecipe.cuisine);
      setPrepTimeMinutes(String(editingRecipe.prepTimeMinutes));
      setIngredientsText(editingRecipe.ingredients.join(', '));
    } else {
      setName('');
      setCuisine('');
      setPrepTimeMinutes('20');
      setIngredientsText('');
    }
    setError('');
  }, [isOpen, editingRecipe]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Введите название блюда');
      return;
    }

    const ingredients = ingredientsText
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);

    const payload: RecipeInput = {
      name: trimmedName,
      cuisine: cuisine.trim() || 'Домашняя',
      prepTimeMinutes: Math.max(1, Number(prepTimeMinutes) || 15),
      ingredients: ingredients.length > 0 ? ingredients : ['По вкусу'],
    };

    startTransition(async () => {
      try {
        if (editingRecipe) {
          const updated = await updateRecipeAction(editingRecipe.id, payload);
          upsertOverride({
            ...editingRecipe,
            ...payload,
            id: updated.id ?? editingRecipe.id,
          });
        } else {
          const created = await createRecipeAction(payload);
          addLocalCreated({
            ...payload,
            id: created.id ?? Date.now(),
          });
        }
        onClose();
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Ошибка сохранения';
        setError(msg);
        onMutationError(msg);
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            {editingRecipe ? 'Редактировать рецепт' : 'Новый рецепт'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="text-sm text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            Закрыть
          </button>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Название *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isPending}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Кухня
              </label>
              <input
                type="text"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                disabled={isPending}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Время (мин)
              </label>
              <input
                type="number"
                min={1}
                value={prepTimeMinutes}
                onChange={(e) => setPrepTimeMinutes(e.target.value)}
                disabled={isPending}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Ингредиенты (через запятую)
            </label>
            <input
              type="text"
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              disabled={isPending}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-60 cursor-pointer"
            >
              {isPending ? 'Сохраняем...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}