import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "client/src") } },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
        proxyTimeout: 10000,
        timeout: 10000,
        configure: (proxy) => {
          proxy.on("error", (err, _req, res: any) => {
            console.warn("[proxy error]", err.message);
            if (!res.headersSent) {
              res.writeHead(503, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ error: "Server starting up, please retry in a moment" }));
            }
          });
        },
      },
    },
  },
  root: "client",
  build: { outDir: "../dist/public" },
});
