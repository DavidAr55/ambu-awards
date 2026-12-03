import { createServerFn } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { z } from "zod";
import { api } from "@/lib/api.server";
import { MAX_NOMINEES } from "@/lib/nominees";
import { clearToken, getToken, storeToken } from "@/lib/session.server";

// Ids are interpolated into API paths, so only well-formed UUIDs are accepted.
const id = z.guid();

// ---------------------------------------------------------------- Auth

export const getCurrentUser = createServerFn({ method: "GET" }).handler(async () => {
  if (!getToken()) return { user: null };
  try {
    return await api("/me");
  } catch (error) {
    if (error.status !== 401) throw error;
    setResponseStatus(200);
    return { user: null };
  }
});

const credentials = z.object({
  employeeNumber: z.string().trim().regex(/^\d{1,10}$/, "Escribe tu número de empleado, solo dígitos"),
});

export const login = createServerFn({ method: "POST" })
  .validator(credentials)
  .handler(async ({ data }) => {
    const { user, token } = await api("/login", { method: "POST", body: { employee_number: data.employeeNumber } });
    storeToken(token);
    return { user };
  });

export const logout = createServerFn({ method: "POST" }).handler(async () => {
  // Signing out must work even if the API is down or the token is already revoked.
  if (getToken()) await api("/logout", { method: "POST" }).catch(() => setResponseStatus(200));
  clearToken();
  return { ok: true };
});

// ---------------------------------------------------------------- Public reads

export const getBoard = createServerFn({ method: "GET" }).handler(() => api("/board"));

export const getResults = createServerFn({ method: "GET" }).handler(() => api("/results"));

export const getUsers = createServerFn({ method: "GET" }).handler(() => api("/admin/users"));

// ---------------------------------------------------------------- Voting

// The API answers `[]` instead of `{}` when there are no votes.
export const getMyVotes = createServerFn({ method: "GET" }).handler(async () => ({ ...(await api("/votes/mine")) }));

export const castVote = createServerFn({ method: "POST" })
  .validator(z.object({ categoryId: id, nomineeId: id }))
  .handler(async ({ data }) => {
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

export const saveCeremony = createServerFn({ method: "POST" })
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
  .handler(({ data }) => api("/admin/ceremony", { method: "PUT", body: data }));

// A person being nominated.
const newNominee = z.object({
  userId: z.number().int(),
  reason: z.string().max(180),
  photoUrl: z.string().max(300_000),
});
const newNominees = z.array(newNominee).max(MAX_NOMINEES);

const toApiNominee = ({ userId, reason, photoUrl }) => ({ user_id: userId, reason, photo_url: photoUrl });

export const saveCategory = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: id.optional(),
      title: z.string().min(1).max(60),
      emoji: z.string().max(8),
      description: z.string().max(180),
      order: z.number(),
      // Only used when creating: the category and its nominees are saved together.
      nominees: newNominees.optional(),
    }),
  )
  .handler(({ data }) => {
    const { id: categoryId, nominees = [], ...fields } = data;
    return save("categories", categoryId, categoryId ? fields : { ...fields, nominees: nominees.map(toApiNominee) });
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .validator(z.object({ id }))
  .handler(({ data }) => remove("categories", data.id));

export const addNominees = createServerFn({ method: "POST" })
  .validator(z.object({ categoryId: id, nominees: newNominees.min(1) }))
  .handler(({ data }) =>
    save("nominees", null, { category_id: data.categoryId, nominees: data.nominees.map(toApiNominee) }),
  );

// Person, category and position are set when nominating; editing keeps them.
export const updateNominee = createServerFn({ method: "POST" })
  .validator(z.object({ id, reason: z.string().max(180), photoUrl: z.string().max(300_000) }))
  .handler(({ data }) => save("nominees", data.id, { reason: data.reason, photo_url: data.photoUrl }));

export const deleteNominee = createServerFn({ method: "POST" })
  .validator(z.object({ id }))
  .handler(({ data }) => remove("nominees", data.id));

export const resetVotes = createServerFn({ method: "POST" }).handler(() => api("/admin/votes", { method: "DELETE" }));
