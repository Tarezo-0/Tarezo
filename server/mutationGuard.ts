import type { RequestHandler } from "express";

/**
 * Mount only on /api/trpc. The static header forces cross-origin browser preflight;
 * this defense depends on not allowing permissive CORS on the API. It is not an
 * authentication token and does not stop non-browser clients or same-origin XSS.
 */
export const tarezoMutationGuard: RequestHandler = (req, res, next) => {
  if (req.method !== "POST") { next(); return; }
  if (req.get("x-tarezo-client") !== "tarezo" || !req.is("application/json")) {
    res.status(403).json({ error: "TAREZO_CLIENT_HEADER_REQUIRED" });
    return;
  }
  next();
};
