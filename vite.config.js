import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        open: true
    },
    // preview: reenvia /api al backend local, igual que Nginx en AWS
    preview: {
        port: 4173,
        proxy: {
            "/api": "http://127.0.0.1:8080"
        }
    },
    test: {
        globals: true,
        environment: "jsdom",
        setupFiles: "./src/test/setup.js",
        css: true,
        coverage: {
            provider: "v8",
            reporter: ["text", "html"],
            include: ["src/**/*.{js,jsx}"],
            // Se mide el codigo de la app, no las pruebas
            exclude: ["src/main.jsx", "src/test/**", "src/**/*.test.{js,jsx}"]
        }
    }
});
