import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: '/play/wordezy-search/', // served at bgameworld.com/play/wordezy-search/ (see worker.js)
  plugins: [react()],
});
