import { t } from "elysia";


export namespace gameModel{

    export const startGameSchema = t.Object({
        isDaily: t.Boolean(),
        genres: t.Optional(t.Array(t.String(), { maxItems: 3 }))
    })

    export type startGameSchema = typeof startGameSchema.static;

    export const startGameResponseSchema = t.Object({
        sessionId: t.String(),
        isDaily: t.Boolean(),
        hintsUsed: t.Number(),
        firstHint: t.Object({
            hintNumber: t.Number(),
            content: t.String(),
        }),
        potentialScore: t.Number(),
        startedAt: t.String(),
    })

    export type startGameResponseSchema = typeof startGameResponseSchema.static;

    export const errorSchema = t.Object({
        error: t.String(),
    })

    export type errorSchema = typeof errorSchema.static;

    export const hintResponseSchema = t.Object({
        hintNumber: t.Number(),
        content: t.String(),
        hintsUsed: t.Number(),
        hintsRemaining: t.Number(),
        potentialScore: t.Number()
    })

    export type hintResponseSchema = typeof hintResponseSchema.static;

    export const guessSchema = t.Object({
        guessedText: t.String()
    })

    export type guessSchema = typeof guessSchema.static;

    export const guessSchemaResponse = t.Object({
        isCorrect: t.Boolean(),
        hintsUsed: t.Number(),
        score: t.Number(),
        status: t.String(),
        correctAnswer: t.Union([t.String(), t.Null()]),
        posterUrl: t.Union([t.String(), t.Null()]),
        timeTakenSecs: t.Union([t.Number(), t.Null()])
    })

    export type guessSchemaResponse = typeof guessSchemaResponse.static;


    export const abandonSchemaResponse = t.Object({
        message: t.String()
    })
    
    export type abandonSchemaResponse = typeof abandonSchemaResponse.static;

    export const historyResponseSchema = t.Array(
        t.Object({
            sessionId: t.String(),
            status: t.String(),
            score: t.Number(),
            hintsUsed: t.Number(),
            isDaily: t.Boolean(),
            startedAt: t.String(),
            completedAt: t.Union([t.String(), t.Null()]),
            mediaItem: t.Object({
                title: t.String(),
                type: t.String(),
                releaseYear: t.Number(),
                posterUrl: t.Union([t.String(), t.Null()])
            })
        })
    )

    export type historyResponseSchema = typeof historyResponseSchema.static
}