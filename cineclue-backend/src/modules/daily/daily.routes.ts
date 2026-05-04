import Elysia from "elysia";
import { authMiddleware } from "../../middleware/auth.middleware";
import { GameType } from "../../db/generated/prisma/enums";
import { dailyModel } from "./daily.model";
import { dailyService } from "./daily.service";
import { rateLimit } from "elysia-rate-limit";


export const dailyRoutes = new Elysia({ prefix: '/daily' })
    .use(authMiddleware)
    .use(rateLimit({
        scoping: 'scoped',
        duration: 60_000,
        max: 20,
        errorResponse: "Too many requests"
      }))
    .post('/set', async ({ user, body, set }) => {
        if (!user) {
            set.status = 401;
            return { error: 'Authentication Required' }
        }
        if (!user.isAdmin) {
            set.status = 403;
            return { error: 'Forbidden' }
        }

        try {
            const result = await dailyService.setDailyChallenge(body.gameType ?? GameType.cineclue, body.mediaItemId)
            return result
        } catch (e) {
            if (e instanceof Error && e.message === 'Daily challenge already set for today') {
                set.status = 400
                return { error: e.message }
            }
            if (e instanceof Error && e.message === 'No eligible media available') {
                set.status = 404
                return { error: e.message }
            }
            if (e instanceof Error && e.message === 'Media item not found') {
                set.status = 404
                return { error: e.message }
            }
            if (e instanceof Error && e.message === "Media item doesn't have 5 approved hints") {
                set.status = 400
                return { error: e.message }
            }
            set.status = 500
            return { error: 'Internal Server Error' }
        }
    }, {
        body: dailyModel.setDailyRequestSchema,
        response: {
            200: dailyModel.setDailyResponseSchema,
            400: dailyModel.errorSchema,
            401: dailyModel.errorSchema,
            403: dailyModel.errorSchema,
            404: dailyModel.errorSchema,
            500: dailyModel.errorSchema,
        }
    })
    .use(rateLimit({
        scoping: 'scoped',
        duration: 60_000,
        max: 20,
        errorResponse: 'Too many request'
    }))
    .get('/today', async ({ query, set }) => {
        try {
            const result = await dailyService.getTodayChallenge(query.gameType ?? GameType.cineclue)
            return {
                challengeId: result.challengeId,
                gameType: result.gameType,
                challengeDate: result.challengeDate,
            }
        } catch (e) {
            if (e instanceof Error && e.message === 'No daily challenge set for today') {
                set.status = 404
                return { error: e.message }
            }
            set.status = 500
            return { error: 'Internal Server Error' }
        }
    }, {
        query: dailyModel.setDailyRequestSchema,
        response: {
            200: dailyModel.todayResponseSchema,
            404: dailyModel.errorSchema,
            500: dailyModel.errorSchema,
        }
    })