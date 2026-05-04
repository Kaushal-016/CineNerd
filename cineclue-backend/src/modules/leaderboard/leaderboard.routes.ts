import Elysia from "elysia";
import { authMiddleware } from "../../middleware/auth.middleware";
import { leaderboardService } from "./leaderboard.service";
import { leaderboardModel } from "./leaderboard.model";
import { t } from "elysia";

export const leaderboardRoutes = new Elysia({prefix : '/leaderboard'})
    .use(authMiddleware)
    .get('/daily', async ({ set }) => {
        try {
            const result = await leaderboardService.getDailyLeaderboard()
            return result
        } catch (e) {
            if (e instanceof Error && e.message === 'No daily challenge is set') {
                set.status = 404
                return { error: e.message }
            }
            set.status = 500
            return { error: "Internal Server Error" }
        }
    }, {
        response: {
            200: t.Array(leaderboardModel.dailyEntrySchema),
            404: leaderboardModel.errorSchema,
            500: leaderboardModel.errorSchema,
        }
    })
    .get('/alltime', async ({ query, set }) => {
        try {
            const result = await leaderboardService.getAllTimeLeaderboard(query.page)
            return result
        } catch (e) {
            set.status = 500
            return { error: "Internal Server Error" }
        }
    }, {
        query: leaderboardModel.allTimeQuerySchema,
        response: {
            200: t.Array(leaderboardModel.allTimeEntrySchema),
            500: leaderboardModel.errorSchema,
        }
    })
    .get('/me', async (ctx) => {
        if (!ctx.user) {
            ctx.set.status = 401
            return { error: "Authentication Required" }
        }

        try {
            const result = await leaderboardService.getMyRank(ctx.user.userId)
            return result
        } catch (e) {
            if (e instanceof Error && e.message === 'Play games to get your rank') {
                ctx.set.status = 404
                return { error: e.message }
            }
            ctx.set.status = 500
            return { error: "Internal Server Error" }
        }
    }, {
        response: {
            200: leaderboardModel.myRankSchema,
            401: leaderboardModel.errorSchema,
            404: leaderboardModel.errorSchema,
            500: leaderboardModel.errorSchema,
        }
    })