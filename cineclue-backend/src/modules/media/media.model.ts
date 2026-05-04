import { t } from "elysia";

export namespace mediaModel {
    export const seedRequestSchema = t.Object({
        type: t.Union([t.Literal("movie"), t.Literal("show")]),
        count: t.Number({ minimum: 1, maximum: 20 }),
        page: t.Optional(t.Number({ minimum: 1, maximum: 500 })),
    })

    export type seedRequestSchema = typeof seedRequestSchema.static;

    export const seedResponseSchema = t.Object({
        seeded: t.Number(),
        skipped: t.Number(),
    })

    export const approveHintResponseSchema = t.Object({
        message: t.String(),
    })

    export const pendingHintSchema = t.Object({
        hintId: t.String(),
        hintNumber: t.Number(),
        content: t.String(),
        mediaItem: t.String(),
        releaseYear: t.Number(),
    })

    export const pendingHintsResponseSchema = t.Array(pendingHintSchema)

    export const generateHintsResponseSchema = t.Object({
        message: t.String(),
        count: t.Number(),
    })

    export const approveAllResponseSchema = t.Object({
        message: t.String(),
        approved: t.Number(),
    })

    export const addRequestSchema = t.Object({
        tmdbId: t.String({ minLength: 1 }),
        type: t.Union([t.Literal("movie"), t.Literal("show")]),
    })

    export const addResponseSchema = t.Object({
        id: t.String(),
        title: t.String(),
        type: t.String(),
        releaseYear: t.Number(),
        hintsGenerated: t.Number(),
    })

    export const errorSchema = t.Object({
        error: t.String(),
    })

    export const searchRequestSchema = t.Object({
        query: t.String({minLength: 1}),
        type: t.Union([t.Literal("movie"), t.Literal("show")]),
        page: t.Optional(t.Number({minimum: 1, maximum: 500}))
    })

    export type searchRequestSchema = typeof searchRequestSchema.static;

    export const discoverRequestSchema = t.Object({
        type: t.Union([t.Literal("movie"), t.Literal("show")]),
        genreId: t.Optional(t.Number()),
        country: t.Optional(t.String()),
        sortBy: t.Optional(t.Union([
            t.Literal("popularity.desc"),
            t.Literal("vote_average.desc"),
            t.Literal("primary_release_date.desc")
        ])),
        page: t.Optional(t.Number({minimum:1, maximum:500}),)
    })

    export type discoverRequestSchema = typeof discoverRequestSchema.static;

    export const tmdbMediaResultSchema = t.Object({
        tmdbId: t.String(),
        type: t.Union([t.Literal("movie"), t.Literal("show")]),
        title: t.String(),
        releaseYear: t.Number(),
        genres: t.Array(t.String()),
        posterUrl: t.Union([t.String(), t.Null()]),
        popularity: t.Number()
    })
    export type tmdbMediaResultSchema =typeof tmdbMediaResultSchema.static;

    export const tmdbMediaListResultSchema = t.Array(tmdbMediaResultSchema)

    export type tmdbMediaListResultSchema = typeof tmdbMediaListResultSchema.static;

    export const allMediaSchema = t.Array(t.Object({
        id: t.String(),
        title: t.String(),
        type: t.String(),
        releaseYear: t.Number(),
        posterUrl: t.Union([t.String(), t.Null()]),
        genres: t.Array(t.String()),
    }))

    export type allMediaSchema = typeof allMediaSchema.static;

    export const suggestRequestSchema = t.Object({
        query: t.String({minLength: 2})
    })
    
    export type suggestRequestSchema = typeof suggestRequestSchema.static;
}
