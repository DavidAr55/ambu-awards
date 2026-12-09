import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_site/categories/$categoryId")({
  loader: async ({ params, parentMatchPromise }) => {
    const { loaderData } = await parentMatchPromise;
    return { title: loaderData?.categories.find((item) => item.id === params.categoryId)?.title };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.title ?? "Categoría"} — Los Felix Awords 2026` }],
  }),
});
