declare module '@server/types' {
  // This prevents the language server from trying to execute the router
  export type AppRouter = typeof import('../../../../server/src/routers/index.js').appRouter;
}
