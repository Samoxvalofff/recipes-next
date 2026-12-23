import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchRecipeById } from '@/lib/recipe-service';

interface RecipePageProps {
  params: Promise<{ id: string }>;
}

export default async function RecipeDetailPage({ params }: RecipePageProps) {
  const { id } = await params;
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const recipe = await fetchRecipeById(numericId);

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-medium text-amber-700 hover:text-amber-800"
        >
          ← Назад к списку рецептов
        </Link>

        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{recipe.name}</h1>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
              {recipe.cuisine}
            </span>
          </div>

          <p className="text-sm text-slate-600">
            Время приготовления:{' '}
            <span className="font-semibold text-slate-900">
              {recipe.prepTimeMinutes} мин
            </span>
            {typeof recipe.rating === 'number' && (
              <span className="ml-4">
                Рейтинг:{' '}
                <span className="font-semibold text-slate-900">{recipe.rating}</span>
              </span>
            )}
          </p>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 mb-2">
              Ингредиенты
            </h2>
            <ul className="flex flex-wrap gap-2">
              {recipe.ingredients.map((item, idx) => (
                <li
                  key={`${recipe.id}-ing-${idx}`}
                  className="rounded-md bg-slate-100 px-3 py-1 text-sm text-slate-700"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {recipe.instructions && recipe.instructions.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 mb-2">
                Приготовление
              </h2>
              <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-700">
                {recipe.instructions.map((step, idx) => (
                  <li key={`${recipe.id}-step-${idx}`}>{step}</li>
                ))}
              </ol>
            </div>
          )}
        </article>
      </div>
    </main>
  );
}