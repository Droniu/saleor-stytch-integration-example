import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Match the Stytch template defaults + most Stytch dashboard instructions
    port: 3000,
    proxy: {
      "/api": "http://localhost:3001",
    },
  },
});
