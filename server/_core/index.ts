import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { toNodeHandler } from "better-auth/node";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { getOwnerAuth, provisionOwnerAccount } from "../ownerAuth";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { tarezoMutationGuard } from "../mutationGuard";

async function startServer() {
  // Fails closed if required auth configuration, schema, or owner mapping is invalid.
  await provisionOwnerAccount();
  const ownerAuth = await getOwnerAuth();
  const app = express();
  const server = createServer(app);
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  // Better Auth must receive the unconsumed request body.
  app.all("/api/auth/*", toNodeHandler(ownerAuth));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.use(
    "/api/trpc",
    tarezoMutationGuard,
    createExpressMiddleware({ router: appRouter, createContext })
  );
  const protectedPages = ["/", "/projects", "/workflows", "/agents", "/approvals", "/library", "/revenue", "/integrations", "/security", "/settings", "/assistant"];
  app.get(protectedPages, async (req, res, next) => {
    try {
      const session = await ownerAuth.api.getSession({ headers: new Headers(req.headers as HeadersInit) });
      if (session?.user) return next();
      const nextPath = `${req.path}${req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : ""}`;
      return res.redirect(302, `/login?next=${encodeURIComponent(nextPath)}`);
    } catch {
      return res.redirect(302, `/login?next=${encodeURIComponent(req.path)}`);
    }
  });
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
