// Vite config: dev server and preview both on 127.0.0.1:8001 (8000 is the Part B tester page).
// base "./" keeps every path relative, so the built site (dist/) works from any folder or sub-path.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { host: "127.0.0.1", port: 8001, strictPort: true },
  preview: { host: "127.0.0.1", port: 8001, strictPort: true },
});
