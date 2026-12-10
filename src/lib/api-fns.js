import { z } from "zod";
import { api } from "@/lib/api";
import { clearToken, getToken, storeToken } from "@/lib/session";

// The calls the app makes to the Laravel API. Those that take input are called as fn({ data }).
const validated = (schema, handler) => async ({ data }) => handler(schema.parse(data));

// Ids are interpolated into API paths, so only well-formed UUIDs are accepted.
const id = z.guid();

// ---------------------------------------------------------------- Auth

export const getCurrentUser = async () => {
  if (!getToken()) return { user: null };
  try {
    return await api("/me");
  } catch (error) {
    if (error.status !== 401) throw error;
    return { user: null };
  }
};

const credentials = z.object({
  employeeNumber: z.string().trim().regex(/^\d{1,10}$/, "Escribe tu número de empleado, solo dígitos"),
});

export const login = validated(credentials, async ({ employeeNumber }) => {
  const { user, token } = await api("/login", { method: "POST", body: { employee_number: employeeNumber } });
  storeToken(token);
  return { user };
});

export const logout = async () => {
  // Signing out must work even if the API is down or the token is already revoked.
  if (getToken()) await api("/logout", { method: "POST" }).catch(() => {});
  clearToken();
  return { ok: true };
};

// ---------------------------------------------------------------- Public reads

export const getBoard = () => api("/board");

export const getResults = () => api("/results");

export const getUsers = () => api("/admin/users");

export const getVoters = () => api("/admin/voters");

// ---------------------------------------------------------------- Voting

// The API answers `[]` instead of `{}` when there are no votes.
export const getMyVotes = async () => ({ ...(await api("/votes/mine")) });

export const castVote = validated(z.object({ categoryId: id, nomineeId: id }), async (data) => {
  await api("/votes", { method: "POST", body: { category_id: data.categoryId, nominee_id: data.nomineeId } });
  return data;
});

// ---------------------------------------------------------------- Admin
// The API enforces the admin role on every /admin route.

// Creates the record, or updates it when there is an id.
const save = (resource, recordId, body) =>
  recordId
    ? api(`/admin/${resource}/${recordId}`, { method: "PUT", body })
    : api(`/admin/${resource}`, { method: "POST", body });

const remove = (resource, recordId) => api(`/admin/${resource}/${recordId}`, { method: "DELETE" });

export const saveCeremony = validated(
  z.object({
    title: z.string().max(60),
    tagline: z.string().max(140),
    venue: z.string().max(80),
    event_date: z.string(),
    voting_open: z.boolean(),
    revealed: z.boolean(),
    results_mode: z.enum(["sealed", "count_only", "live"]),
  }),
  (data) => api("/admin/ceremony", { method: "PUT", body: data }),
);

// A person being nominated. A guest, someone without an employee number, has no userId.
const newNominee = z
  .object({
    userId: z.number().int().nullable(),
    // Name on the ballot; empty means the person's own, so a guest always needs one.
    name: z.string().trim().max(60),
    reason: z.string().max(180),
    photoUrl: z.string().max(300_000),
  })
  .refine((nominee) => nominee.userId !== null || nominee.name, { message: "Escribe el nombre del invitado" });
const newNominees = z.array(newNominee);

const toApiNominee = ({ userId, name, reason, photoUrl }) => ({ user_id: userId, name, reason, photo_url: photoUrl });

export const saveCategory = validated(
  z.object({
    id: id.optional(),
    title: z.string().min(1).max(60),
    emoji: z.string().max(8),
    description: z.string().max(180),
    order: z.number(),
    // Only used when creating: the category and its nominees are saved together.
    nominees: newNominees.optional(),
  }),
  (data) => {
    const { id: categoryId, nominees = [], ...fields } = data;
    return save("categories", categoryId, categoryId ? fields : { ...fields, nominees: nominees.map(toApiNominee) });
  },
);

export const deleteCategory = validated(z.object({ id }), (data) => remove("categories", data.id));

export const addNominees = validated(z.object({ categoryId: id, nominees: newNominees.min(1) }), (data) =>
  save("nominees", null, { category_id: data.categoryId, nominees: data.nominees.map(toApiNominee) }),
);

// Person, category and position are set when nominating; editing keeps them.
export const updateNominee = validated(
  z.object({ id, name: z.string().trim().max(60), reason: z.string().max(180), photoUrl: z.string().max(300_000) }),
  (data) => save("nominees", data.id, { name: data.name, reason: data.reason, photo_url: data.photoUrl }),
);

// The winner of a category whatever the votes say: a nominee on the ballot, or someone kept off it.
export const setSurpriseWinner = validated(
  z.union([z.object({ categoryId: id, nomineeId: id }), z.object({ categoryId: id, nominee: newNominee })]),
  (data) =>
    api(`/admin/categories/${data.categoryId}/surprise-winner`, {
      method: "PUT",
      body: data.nomineeId ? { nominee_id: data.nomineeId } : { nominee: toApiNominee(data.nominee) },
    }),
);

export const clearSurpriseWinner = validated(z.object({ categoryId: id }), (data) =>
  api(`/admin/categories/${data.categoryId}/surprise-winner`, { method: "DELETE" }),
);

// The clip that plays in a category, already cut and encoded by the browser (see lib/song.js).
export const setCategorySong = validated(
  z.object({ categoryId: id, title: z.string().trim().min(1).max(120), duration: z.number().min(1).max(61), audio: z.string() }),
  (data) =>
    api(`/admin/categories/${data.categoryId}/song`, {
      method: "PUT",
      body: { title: data.title, duration: data.duration, audio: data.audio },
    }),
);

export const renameCategorySong = validated(z.object({ categoryId: id, title: z.string().trim().min(1).max(120) }), (data) =>
  api(`/admin/categories/${data.categoryId}/song`, { method: "PATCH", body: { title: data.title } }),
);

export const deleteCategorySong = validated(z.object({ categoryId: id }), (data) =>
  api(`/admin/categories/${data.categoryId}/song`, { method: "DELETE" }),
);

export const deleteNominee = validated(z.object({ id }), (data) => remove("nominees", data.id));

export const resetVotes = () => api("/admin/votes", { method: "DELETE" });
