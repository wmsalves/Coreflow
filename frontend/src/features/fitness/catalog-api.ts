import "server-only";
import catalog from "@/features/fitness/data/exercise-catalog.json";
import type { ExerciseDetail, ExerciseSummary } from "@/features/fitness/types";

// Local catalog, credited in public/exercises/NOTICE.md.
// internalId is saved with user plans: keep it stable and only append new entries.
type CatalogEntry = (typeof catalog)[number];

function toSummary(entry: CatalogEntry): ExerciseSummary {
  return {
    bodyPart: entry.bodyPart,
    category: entry.category,
    equipment: entry.equipment,
    gifUrl: `/exercises/${entry.id}.webp`,
    id: entry.id,
    imageUrl: `/exercises/${entry.id}.still.webp`,
    internalId: entry.internalId,
    name: entry.name,
    target: entry.target,
    videoUrl: null,
  };
}

// Lower case and without accents, so "triceps" finds "Tríceps".
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export async function listExerciseCatalog(): Promise<ExerciseSummary[]> {
  return catalog.map(toSummary);
}

export async function searchExerciseCatalog(query: string): Promise<ExerciseSummary[]> {
  const words = normalize(query).split(/\s+/).filter(Boolean);

  return catalog
    .filter((entry) => {
      const text = normalize(
        [entry.name, ...entry.aliases, entry.bodyPart, entry.target, entry.equipment].join(" "),
      );
      return words.every((word) => text.includes(word));
    })
    .map(toSummary);
}

export async function getExerciseCatalogDetail(id: string): Promise<ExerciseDetail> {
  const entry = catalog.find((item) => item.id === id);

  if (!entry) {
    throw new Error("Exercise not found.");
  }

  return {
    ...toSummary(entry),
    instructions: entry.instructions,
    secondaryMuscles: entry.secondaryMuscles,
  };
}
