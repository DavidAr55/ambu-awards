import { fileURLToPath } from "node:url";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // The browser calls "/api" in development, so other devices on the network need no extra setup.
  server: { proxy: { "/api": "http://127.0.0.1:8000" } },
  plugins: [tanstackRouter({ target: "react" }), react()],
});
