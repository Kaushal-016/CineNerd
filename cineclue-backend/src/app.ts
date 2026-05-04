import { Elysia } from "elysia";
import { authMiddleware } from "./middleware/auth.middleware";
import { authRoute } from "./modules/auth/auth.routes";
import { gameRoutes } from "./modules/game/game.routes";
import { mediaRoutes } from "./modules/media/media.routes";
import { dailyRoutes } from "./modules/daily/daily.routes";
import { leaderboardRoutes } from "./modules/leaderboard/leaderboard.routes";
import { rateLimit } from "elysia-rate-limit";
export const app = new Elysia()
  .use(rateLimit({
    duration: 60_000,
    max: 300,
    errorResponse: 'Too many request',
    generator: async (req, server) => {
      return server?.requestIP(req)?.address ?? req.headers.get('x-forwarded-for') ?? '127.0.0.1';
    }
  }))
  .use(authMiddleware)
  .use(authRoute)
  .use(gameRoutes)
  .use(mediaRoutes)
  .use(dailyRoutes)
  .use(leaderboardRoutes);


export type App = typeof app;
