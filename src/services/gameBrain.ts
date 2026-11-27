// GameBrain (https://gamebrain.co/api)
import type { NewLibraryItem } from "../store/LibraryStore";
// requests go through api/gamebrain.ts, which adds the API key

type GameBrainSearchResult = { id: number; name: string; image?: string | null };
type GameBrainGame = { developer?: string | null };

async function gameBrainFetch<T>(params: string): Promise<T> {
  const response = await fetch(`/api/gamebrain?${params}`);
  if (!response.ok) throw new Error(`GameBrain request failed: ${response.status}`);
  return response.json() as Promise<T>;
}

// the same shape the book search results use
export async function searchGames(term: string): Promise<NewLibraryItem[]> {
  const data = await gameBrainFetch<{ results: GameBrainSearchResult[] }>(`query=${encodeURIComponent(term)}`);
  return data.results.map((game) => ({
    externalId: String(game.id),
    coverUrl: game.image ?? "",
    title: game.name,
    creator: "", // search results have no developer; it's looked up when the game is added
    mediaType: "Videogame",
  }));
}

export async function fetchGameDeveloper(id: string) {
  const game = await gameBrainFetch<GameBrainGame>(`id=${encodeURIComponent(id)}`);
  return game.developer || "Unknown";
}
