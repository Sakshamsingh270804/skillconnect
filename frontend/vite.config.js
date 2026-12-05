import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Proxy avoids CORS in development.
// Browser calls /course-api/... -> http://localhost:8081/...
// Browser calls /enroll-api/... -> http://localhost:8082/...
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/course-api": {
        target: "http://localhost:8081",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/course-api/, ""),
      },
      "/enroll-api": {
        target: "http://localhost:8082",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/enroll-api/, ""),
      },
    },
  },
});
