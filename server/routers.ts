import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { tarezoRouter } from "./tarezo";
import { securityRouter } from "./security";

export const appRouter = router({
  system: systemRouter,
  tarezo: tarezoRouter,
  security: securityRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
  }),
});

export type AppRouter = typeof appRouter;
