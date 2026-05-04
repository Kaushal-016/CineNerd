import { t } from "elysia";


export namespace leaderboardModel{

    export const dailyEntrySchema = t.Object({
        rank: t.Number(),
        username: t.String(),
        score: t.Number(),
        hintsUsed: t.Number(),
        timeTakenSecs: t.Union([t.Number(), t.Null()])
    })

    export type dailyEntrySchema = typeof dailyEntrySchema.static;

    export const errorSchema = t.Object({
        error: t.String()
    })

    export const allTimeEntrySchema = t.Object({
        rank: t.Number(),
        username: t.String(),
        totalScore: t.Number(),
        gamesPlayed: t.Number(),
        gamesWon: t.Number(),
        avgHintsUsed: t.Number()
    })

    export type allTimeEntrySchema = typeof allTimeEntrySchema.static;

    export const myRankSchema = t.Object({
        rank: t.Number(),
        totalScore: t.Number(),
        gamesPlayed: t.Number(),
        gamesWon: t.Number(),
        avgHintsUsed: t.Number()
    })

    export type myRankSchema = typeof myRankSchema.static;

    export const allTimeQuerySchema = t.Object({
        page: t.Optional(t.Numeric({ default: 1 }))
    })

    export type allTimeQuerySchema = typeof allTimeQuerySchema.static;
}