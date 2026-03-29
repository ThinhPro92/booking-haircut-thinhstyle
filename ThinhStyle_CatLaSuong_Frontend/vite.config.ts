import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 3000, // Bạn có thể chỉ định port cho frontend nếu muốn
    proxy: {
      "/api": {
        target: "http://localhost:8888",
        changeOrigin: true,
        // rewrite: (path) => path.replace(/^\/api/, ""), // Chỉ dùng nếu backend ko có tiền tố /api
      },
    },
  },
});
