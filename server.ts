import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON
  app.use(express.json());

  // API Route: Health Check
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      message: "Nexus OS Backend is operational",
      timestamp: new Date().toISOString() 
    });
  });

  // API Route: Example for user data (placeholder for future expansion)
  app.get("/api/user/profile", (req, res) => {
    res.json({
      name: "Nexus User",
      role: "Optimizer",
      systemLevel: 5
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        host: '0.0.0.0',
        port: 3000
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`\x1b[36m%s\x1b[0m`, `-----------------------------------------`);
    console.log(`\x1b[36m%s\x1b[0m`, `🚀 Nexus Backend running at http://localhost:${PORT}`);
    console.log(`\x1b[36m%s\x1b[0m`, `📡 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`\x1b[36m%s\x1b[0m`, `-----------------------------------------`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
