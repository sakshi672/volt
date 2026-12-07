import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized=id.replaceAll('\\','/');
          if(/\/node_modules\/(react|react-dom|scheduler)\//.test(normalized))return 'react';
          if(/\/node_modules\/(three|@react-three|three-stdlib)\//.test(normalized))return 'three';
        },
      },
    },
  },
});
