// The Worker's entry: TanStack Start's default handler. Keep it as `main` in wrangler.jsonc.
import { createStartHandler, defaultStreamHandler } from "@tanstack/react-start/server";

const handler = createStartHandler(defaultStreamHandler);

export default { fetch: handler };
