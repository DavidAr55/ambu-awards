import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { optionalUser, requireAdmin, requireUser } from "@/lib/auth-middleware";
import { endSession, getSessionUser, startSession } from "@/lib/session.server";
import { db, hashPassword, newId, toPublicUser } from "@/lib/db.server";

const byOrderThenName = (a, b) =>
  (a.order ?? 0) - (b.order ?? 0) || String(a.name || a.title || "").localeCompare(String(b.name || b.title || ""));

function loadBoard() {
  const ceremony = db.ceremonies[0] ?? null;

  const categories = [...db.categories].sort(byOrderThenName).map((category) => ({
    id: category.id,
    title: category.title,
    emoji: category.emoji || "🏆",
    description: category.description || "",
    nominees: db.nominees
      .filter((nominee) => nominee.category_id === category.id)
      .sort(byOrderThenName)
      .map((nominee) => ({
        id: nominee.id,
        name: nominee.name,
        reason: nominee.reason || "",
        photo_url: nominee.photo_url || "",
      })),
  }));

  return { ceremony, categories, nomineeCount: db.nominees.length };
}

const removeVotes = (predicate) => {
  db.votes = db.votes.filter((vote) => !predicate(vote));
};

// ---------------------------------------------------------------- Auth

export const getCurrentUser = createServerFn({ method: "GET" })
  .middleware([optionalUser])
  .handler(({ context }) => ({ user: context.user }));

const credentials = z.object({
  email: z.string().trim().toLowerCase().email("Escribe un correo válido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export const login = createServerFn({ method: "POST" })
  .validator(credentials)
  .handler(async ({ data }) => {
    const user = db.users.find((item) => item.email === data.email);
    if (!user || user.password_hash !== (await hashPassword(data.password))) {
      throw new Error("Correo o contraseña incorrectos");
    }
    startSession(user.id);
    return { user: toPublicUser(user) };
  });

export const register = createServerFn({ method: "POST" })
  .validator(credentials)
  .handler(async ({ data }) => {
    if (db.users.some((item) => item.email === data.email)) throw new Error("Ese correo ya está registrado");
    const user = {
      id: newId(),
      email: data.email,
      full_name: data.email.split("@")[0],
      password_hash: await hashPassword(data.password),
      // The first account created becomes the admin.
      role: db.users.length === 0 ? "admin" : "user",
    };
    db.users.push(user);
    startSession(user.id);
    return { user: toPublicUser(user) };
  });

export const logout = createServerFn({ method: "POST" }).handler(() => {
  endSession();
  return { ok: true };
});

// ---------------------------------------------------------------- Public reads

export const getBoard = createServerFn({ method: "GET" }).handler(() => loadBoard());

export const getResults = createServerFn({ method: "GET" }).handler(() => {
  const board = loadBoard();
  const votes = db.votes;
  const user = getSessionUser();

  const isAdmin = user?.role === "admin";
  const ceremony = board.ceremony;
  const mode = ceremony?.results_mode ?? "sealed";
  const unlocked = isAdmin || ceremony?.revealed === true || mode === "live";
  const totalVotes = votes.length;
  const voters = new Set(votes.map((vote) => vote.user_id)).size;

  const summary = {
    isAdmin,
    mode,
    revealed: !!ceremony?.revealed,
    eventDate: ceremony?.event_date ?? null,
    title: ceremony?.title ?? "Los Oscares",
    totalVotes,
    voters,
  };

  if (!unlocked) return { ...summary, locked: true, categories: [] };

  const categories = board.categories.map((category) => {
    const categoryVotes = votes.filter((vote) => vote.category_id === category.id);
    const nominees = category.nominees.map((nominee) => ({
      ...nominee,
      votes: categoryVotes.filter((vote) => vote.nominee_id === nominee.id).length,
    }));
    const top = nominees.reduce((max, nominee) => Math.max(max, nominee.votes), 0);
    const winners = top > 0 ? nominees.filter((nominee) => nominee.votes === top).map((nominee) => nominee.name) : [];
    return { ...category, nominees, totalVotes: categoryVotes.length, winners, tie: winners.length > 1 };
  });

  return { ...summary, locked: false, categories };
});

// ---------------------------------------------------------------- Voting

export const getMyVotes = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(({ context }) => {
    const map = {};
    db.votes.filter((vote) => vote.user_id === context.user.id).forEach((vote) => {
      map[vote.category_id] = vote.nominee_id;
    });
    return map;
  });

export const castVote = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ categoryId: z.string().min(1), nomineeId: z.string().min(1) }))
  .handler(({ data, context }) => {
    const ceremony = db.ceremonies[0];
    if (ceremony && ceremony.voting_open === false) throw new Error("La votación ya está cerrada");

    const nominee = db.nominees.find((item) => item.id === data.nomineeId && item.category_id === data.categoryId);
    if (!nominee) throw new Error("Ese nominado no pertenece a la categoría");

    const mine = db.votes.find((vote) => vote.category_id === data.categoryId && vote.user_id === context.user.id);
    if (mine) {
      mine.nominee_id = data.nomineeId;
    } else {
      db.votes.push({
        id: newId(),
        category_id: data.categoryId,
        nominee_id: data.nomineeId,
        user_id: context.user.id,
        voter_name: context.user.full_name || context.user.email || "",
      });
    }

    return { categoryId: data.categoryId, nomineeId: data.nomineeId };
  });

export const nominate = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      categoryId: z.string().min(1),
      name: z.string().min(1).max(60),
      reason: z.string().max(180).optional().default(""),
      photoUrl: z.string().max(300_000).optional().default(""),
    }),
  )
  .handler(({ data }) => {
    const existing = db.nominees.filter((item) => item.category_id === data.categoryId);
    if (existing.length >= 4) throw new Error("Esta categoría ya tiene sus cuatro nominados");

    const nominee = {
      id: newId(),
      category_id: data.categoryId,
      name: data.name.trim(),
      reason: (data.reason || "").trim(),
      photo_url: data.photoUrl || "",
      order: existing.length,
    };
    db.nominees.push(nominee);
    return nominee;
  });

// ---------------------------------------------------------------- Admin

export const saveCeremony = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      title: z.string().max(60),
      tagline: z.string().max(140),
      venue: z.string().max(80),
      event_date: z.string(),
      voting_open: z.boolean(),
      revealed: z.boolean(),
      results_mode: z.enum(["sealed", "count_only", "live"]),
    }),
  )
  .handler(({ data }) => {
    if (db.ceremonies[0]) Object.assign(db.ceremonies[0], data);
    else db.ceremonies.push({ id: newId(), ...data });
    return db.ceremonies[0];
  });

export const saveCategory = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      id: z.string().optional(),
      title: z.string().min(1).max(60),
      emoji: z.string().max(8),
      description: z.string().max(180),
      order: z.number(),
    }),
  )
  .handler(({ data }) => {
    const { id, ...fields } = data;
    const existing = id ? db.categories.find((item) => item.id === id) : null;
    if (existing) return Object.assign(existing, fields);
    const category = { id: newId(), ...fields };
    db.categories.push(category);
    return category;
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ id: z.string() }))
  .handler(({ data }) => {
    db.nominees = db.nominees.filter((item) => item.category_id !== data.id);
    removeVotes((vote) => vote.category_id === data.id);
    db.categories = db.categories.filter((item) => item.id !== data.id);
    return { ok: true };
  });

export const saveNominee = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      id: z.string().optional(),
      categoryId: z.string().optional(),
      name: z.string().min(1).max(60),
      reason: z.string().max(180),
      photoUrl: z.string().max(300_000),
      order: z.number().optional(),
    }),
  )
  .handler(({ data }) => {
    const fields = { name: data.name.trim(), reason: data.reason, photo_url: data.photoUrl };
    const existing = data.id ? db.nominees.find((item) => item.id === data.id) : null;
    if (existing) return Object.assign(existing, fields);
    if (!data.categoryId) throw new Error("Missing category");
    const nominee = { id: newId(), category_id: data.categoryId, order: data.order ?? 0, ...fields };
    db.nominees.push(nominee);
    return nominee;
  });

export const deleteNominee = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ id: z.string() }))
  .handler(({ data }) => {
    removeVotes((vote) => vote.nominee_id === data.id);
    db.nominees = db.nominees.filter((item) => item.id !== data.id);
    return { ok: true };
  });

export const resetVotes = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .handler(() => {
    db.votes = [];
    return { ok: true };
  });
