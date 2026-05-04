import Elysia from "elysia";
import { authMiddleware } from "../../middleware/auth.middleware";
import { mediaModel } from "./media.model";
import { mediaService } from "./media.service";
import { tmdbService } from "./tmdb/tmdb.service";
import { rateLimit } from "elysia-rate-limit";

export const mediaRoutes = new Elysia({ prefix: "/media" })
    .use(authMiddleware)
    .get("/demo/:mediaItemId", async ({ params, set }) => {
        try {
            const result = await mediaService.getDemoMedia(params.mediaItemId)
            return result
        } catch (e) {
            if (e instanceof Error && e.message === "Media item not found") {
                set.status = 404
                return { error: e.message }
            }
            set.status = 500
            return { error: "Internal Server Error" }
        }
    })
    .use(rateLimit({
        scoping:'scoped',
        duration:60_000,
        max:20,
        errorResponse: 'Too many requests'
    }))
    .post("/seed", async ({ body, user, set }) => {
        if (!user) {
            set.status = 401
            return { error: "Authentication Required" }
        }

        if (!user.isAdmin) {
            set.status = 403
            return { error: "Forbidden" }
        }

        try {
            const result = await mediaService.seedMedia(body.type, body.count, body.page ?? 1)
            return result
        } catch (e) {
            set.status = 500
            return { error: e instanceof Error ? e.message : "Internal Server Error" }
        }
    }, {
        body: mediaModel.seedRequestSchema,
        response: {
            200: mediaModel.seedResponseSchema,
            401: mediaModel.errorSchema,
            403: mediaModel.errorSchema,
            500: mediaModel.errorSchema,
        }
    })
    .use(rateLimit({
        scoping:'scoped',
        duration:60_000,
        max:20,
        errorResponse: 'Too many response'
    }))
    .patch("/hints/:hintId/approve", async ({ params, user, set }) => {
        if (!user) {
            set.status = 401
            return { error: "Authentication Required" }
        }

        if (!user.isAdmin) {
            set.status = 403
            return { error: "Forbidden" }
        }

        try {
            const result = await mediaService.approveHint(params.hintId)
            return result
        } catch (e) {
            if (e instanceof Error && e.message === "Hint not found") {
                set.status = 404
                return { error: e.message }
            }
            set.status = 500
            return { error: "Internal Server Error" }
        }
    }, {
        response: {
            200: mediaModel.approveHintResponseSchema,
            401: mediaModel.errorSchema,
            403: mediaModel.errorSchema,
            404: mediaModel.errorSchema,
            500: mediaModel.errorSchema,
        }
    })
    .use(rateLimit({
        scoping: 'scoped',
        duration:60_000,
        max:20,
        errorResponse: 'Too many response'
    }))
    .post("/:mediaItemId/generate-hints", async ({ params, user, set }) => {
        if (!user) {
            set.status = 401
            return { error: "Authentication Required" }
        }

        if (!user.isAdmin) {
            set.status = 403
            return { error: "Forbidden" }
        }

        try {
            const result = await mediaService.generateHintsForMedia(params.mediaItemId)
            return result
        } catch (e) {
            if (e instanceof Error && e.message === "Media item not found") {
                set.status = 404
                return { error: e.message }
            }
            if (e instanceof Error && e.message === "Hints already exist for this media item") {
                set.status = 400
                return { error: e.message }
            }
            set.status = 500
            return { error: "Internal Server Error" }
        }
    }, {
        response: {
            200: mediaModel.generateHintsResponseSchema,
            401: mediaModel.errorSchema,
            403: mediaModel.errorSchema,
            404: mediaModel.errorSchema,
            400: mediaModel.errorSchema,
            500: mediaModel.errorSchema,
        }
    })
    .use(rateLimit({
        scoping: 'scoped',
        duration:60_000,
        max:20,
        errorResponse: 'Too many requests'
    }))
    .patch("/:mediaItemId/approve-all", async ({ params, user, set }) => {
        if (!user) {
            set.status = 401
            return { error: "Authentication Required" }
        }

        if (!user.isAdmin) {
            set.status = 403
            return { error: "Forbidden" }
        }

        try {
            const result = await mediaService.approveAllHints(params.mediaItemId)
            return result
        } catch (e) {
            if (e instanceof Error && e.message === "Media item not found") {
                set.status = 404
                return { error: e.message }
            }
            if (e instanceof Error && e.message === "No pending hints found for this media item") {
                set.status = 400
                return { error: e.message }
            }
            set.status = 500
            return { error: "Internal Server Error" }
        }
    }, {
        response: {
            200: mediaModel.approveAllResponseSchema,
            401: mediaModel.errorSchema,
            403: mediaModel.errorSchema,
            404: mediaModel.errorSchema,
            400: mediaModel.errorSchema,
            500: mediaModel.errorSchema,
        }
    })
    .use(rateLimit({
        scoping: 'scoped',
        duration:60_000,
        max:30,
        errorResponse: 'Too many response'
    }))
    .get("/hints/pending", async ({ user, set }) => {
        if (!user) {
            set.status = 401
            return { error: "Authentication Required" }
        }

        if (!user.isAdmin) {
            set.status = 403
            return { error: "Forbidden" }
        }

        try {
            const result = await mediaService.getPendingHints()
            return result
        } catch (e) {
            set.status = 500
            return { error: "Internal Server Error" }
        }
    }, {
        response: {
            200: mediaModel.pendingHintsResponseSchema,
            401: mediaModel.errorSchema,
            403: mediaModel.errorSchema,
            500: mediaModel.errorSchema,
        }
    })
    .use(rateLimit({
        scoping: 'scoped',
        duration: 60_000,
        max: 10,
        errorResponse: 'Too many requests'
    }))
    .post("/add", async ({ body, user, set }) => {
        if (!user) {
            set.status = 401
            return { error: "Authentication Required" }
        }

        if (!user.isAdmin) {
            set.status = 403
            return { error: "Forbidden" }
        }

        try {
            const result = await mediaService.addMediaByTmdbId(body.tmdbId, body.type)
            return result
        } catch (e) {
            if (e instanceof Error && e.message === "Media item already exists") {
                set.status = 400
                return { error: e.message }
            }
            set.status = 500
            return { error: e instanceof Error ? e.message : "Internal Server Error" }
        }
    }, {
        body: mediaModel.addRequestSchema,
        response: {
            200: mediaModel.addResponseSchema,
            400: mediaModel.errorSchema,
            401: mediaModel.errorSchema,
            403: mediaModel.errorSchema,
            500: mediaModel.errorSchema,
        }
    })
    .use(rateLimit({
        scoping: 'scoped',
        duration: 60_000,
        max: 20,
        errorResponse: 'Too many requests'
    }))
    .post("/search", async ({ body, user, set }) => {
        if (!user) {
            set.status = 401
            return { error: "Authentication Required" }
        }

        if (!user.isAdmin) {
            set.status = 403
            return { error: "Forbidden" }
        }

        try {
            const results = await tmdbService.searchMedia(body.query, body.type, body.page ?? 1)
            return results
        } catch (e) {
            set.status = 500
            return { error: e instanceof Error ? e.message : "Internal Server Error" }
        }
    }, {
        body: mediaModel.searchRequestSchema,
        response: {
            200: mediaModel.tmdbMediaListResultSchema,
            401: mediaModel.errorSchema,
            403: mediaModel.errorSchema,
            500: mediaModel.errorSchema,
        }
    })
    .use(rateLimit({
        scoping: 'scoped',
        duration: 60_000,
        max: 20,
        errorResponse: 'Too many requests'
    }))
    .post("/discover", async ({ body, user, set }) => {
        if (!user) {
            set.status = 401
            return { error: "Authentication Required" }
        }

        if (!user.isAdmin) {
            set.status = 403
            return { error: "Forbidden" }
        }

        try {
            const results = await tmdbService.discoverMedia(
                body.type,
                {
                    genreId: body.genreId,
                    country: body.country,
                    sortBy: body.sortBy,
                },
                body.page ?? 1
            )
            return results
        } catch (e) {
            set.status = 500
            return { error: e instanceof Error ? e.message : "Internal Server Error" }
        }
    }, {
        body: mediaModel.discoverRequestSchema,
        response: {
            200: mediaModel.tmdbMediaListResultSchema,
            401: mediaModel.errorSchema,
            403: mediaModel.errorSchema,
            500: mediaModel.errorSchema,
        }
    })
    .get("/all", async ({ user, set }) => {
        if (!user) {
            set.status = 401
            return { error: "Authentication Required" }
        }
        if (!user.isAdmin) {
            set.status = 403
            return { error: "Forbidden" }
        }
        try {
            const result = await mediaService.getAllMedia()
            return result
        } catch (e) {
            set.status = 500
            return { error: "Internal Server Error" }
        }
    }, {
        response: {
            200: mediaModel.allMediaSchema,
            401: mediaModel.errorSchema,
            403: mediaModel.errorSchema,
            500: mediaModel.errorSchema,
        }
    })
    .get("/suggest", async({query, user, set}) => {
        if(!user){
            set.status = 401;
            return { error: "Authentication Required" }
        }
        try{
            const result = await mediaService.suggestCine(query.query)
            return result
        }
        catch(e){
            set.status = 500
            return{error: "Internal Server Error"}
        }
    },{
        query: mediaModel.suggestRequestSchema
    })
