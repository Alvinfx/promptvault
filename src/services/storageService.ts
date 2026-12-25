/**
 * Storage abstraction layer.
 * Currently backed by localStorage.
 * Designed for easy swap to Supabase, Irys, or any backend.
 */

export interface SavedPrompt {
  id: string;
  prompt: string;
  goal: string;
  categoryId: string;
  subcategory: string;
  modelId: string;
  modelName: string;
  timestamp: number;
  tags: string[];
  isFavorite: boolean;
}

const STORAGE_KEY = 'promptvault_prompts';
const FAVORITES_KEY = 'promptvault_favorites';

function generateId(): string {
  return `pv_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

function getAll(): SavedPrompt[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persist(prompts: SavedPrompt[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
}

export const storageService = {
  savePrompt(data: Omit<SavedPrompt, 'id' | 'isFavorite'>): SavedPrompt {
    const prompts = getAll();
    const saved: SavedPrompt = {
      ...data,
      id: generateId(),
      isFavorite: false,
    };
    prompts.unshift(saved);
    persist(prompts);
    return saved;
  },

  getPrompts(): SavedPrompt[] {
    return getAll().sort((a, b) => b.timestamp - a.timestamp);
  },

  getPromptById(id: string): SavedPrompt | null {
    return getAll().find((p) => p.id === id) || null;
  },

  deletePrompt(id: string): boolean {
    const prompts = getAll();
    const filtered = prompts.filter((p) => p.id !== id);
    if (filtered.length === prompts.length) return false;
    persist(filtered);
    return true;
  },

  updatePrompt(id: string, updates: Partial<SavedPrompt>): SavedPrompt | null {
    const prompts = getAll();
    const index = prompts.findIndex((p) => p.id === id);
    if (index === -1) return null;
    prompts[index] = { ...prompts[index], ...updates, id }; // id cannot be changed
    persist(prompts);
    return prompts[index];
  },

  toggleFavorite(id: string): boolean {
    const prompts = getAll();
    const prompt = prompts.find((p) => p.id === id);
    if (!prompt) return false;
    prompt.isFavorite = !prompt.isFavorite;
    persist(prompts);
    return prompt.isFavorite;
  },

  getFavorites(): SavedPrompt[] {
    return getAll()
      .filter((p) => p.isFavorite)
      .sort((a, b) => b.timestamp - a.timestamp);
  },

  searchPrompts(query: string): SavedPrompt[] {
    const lower = query.toLowerCase();
    return getAll().filter(
      (p) =>
        p.goal.toLowerCase().includes(lower) ||
        p.prompt.toLowerCase().includes(lower) ||
        p.tags.some((t) => t.toLowerCase().includes(lower)) ||
        p.subcategory.toLowerCase().includes(lower)
    );
  },

  getPromptsByCategory(categoryId: string): SavedPrompt[] {
    return getAll()
      .filter((p) => p.categoryId === categoryId)
      .sort((a, b) => b.timestamp - a.timestamp);
  },

  exportPrompts(): string {
    return JSON.stringify(getAll(), null, 2);
  },

  importPrompts(json: string): number {
    try {
      const imported: SavedPrompt[] = JSON.parse(json);
      if (!Array.isArray(imported)) return 0;
      const existing = getAll();
      const existingIds = new Set(existing.map((p) => p.id));
      const newPrompts = imported.filter((p) => !existingIds.has(p.id));
      persist([...newPrompts, ...existing]);
      return newPrompts.length;
    } catch {
      return 0;
    }
  },

  clearAll(): void {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(FAVORITES_KEY);
  },

  getCount(): number {
    return getAll().length;
  },
};
