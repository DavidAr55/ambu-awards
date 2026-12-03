// In-memory mock database. Data lives in the server process and resets on restart.
// Swap this module for a real database when you are ready; server-fns.js is the only consumer.

const SEED_CATEGORIES = [
  { title: "Best Procrastinator", emoji: "😴", description: "Awarded to the master of tomorrow." },
  { title: "Most Likely to Be Late", emoji: "⏰", description: "Never on time, always with an excuse." },
];

const createStore = () => {
  const store = {
    users: [],
    sessions: new Map(),
    ceremonies: [],
    categories: [],
    nominees: [],
    votes: [],
  };

  store.ceremonies.push({
    id: crypto.randomUUID(),
    title: "Los Oscares de la Banda",
    tagline: "",
    venue: "",
    event_date: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    voting_open: true,
    revealed: false,
    results_mode: "sealed",
  });

  SEED_CATEGORIES.forEach((category, order) => {
    store.categories.push({ id: crypto.randomUUID(), order, ...category });
  });

  return store;
};

// Cached on globalThis so dev-server module reloads keep the data.
export const db = (globalThis.__ambuDb ??= createStore());

export const newId = () => crypto.randomUUID();

export async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export const toPublicUser = (user) => ({
  id: user.id,
  email: user.email,
  full_name: user.full_name,
  role: user.role,
});
