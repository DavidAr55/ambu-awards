import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { getRouter } from "./router";
import "./index.css";

// index.html carries a title for link previews; from here on each route's head() sets it.
document.querySelector("title[data-static]")?.remove();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={getRouter()} />
  </StrictMode>,
);
