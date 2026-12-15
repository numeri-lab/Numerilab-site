import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

const backendUploadsDir = path.resolve(import.meta.dirname, "../backend/uploads");

const MIME_TYPES = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf"
};

function serveBackendUploadsPlugin() {
  return {
    name: "serve-backend-uploads",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || (!req.url.startsWith("/uploads/") && !req.url.startsWith("/media/"))) {
          return next();
        }
        const relPath = decodeURIComponent(req.url.replace(/^\/(uploads|media)\//, "").split("?")[0]);
        const fullPath = path.resolve(backendUploadsDir, relPath);
        if (!fullPath.startsWith(backendUploadsDir + path.sep)) {
          return next();
        }
        if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
          const ext = path.extname(fullPath).toLowerCase();
          if (MIME_TYPES[ext]) {
            res.setHeader("Content-Type", MIME_TYPES[ext]);
          }
          fs.createReadStream(fullPath).pipe(res);
          return;
        }
        next();
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), serveBackendUploadsPlugin()],
  server: {
    port: 5173,
    fs: { allow: [".", "../backend/data/formations.json", "../backend/uploads"] },
    proxy: {
      "/api": "http://127.0.0.1:8138"
    }
  },
  build: { emptyOutDir: true }
});
