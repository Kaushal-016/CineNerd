import { t } from "elysia";
import { GameType } from "../../db/generated/prisma/enums";


export namespace dailyModel{
    export const setDailyRequestSchema = t.Object({
        gameType: t.Optional(t.Enum(GameType)),
        mediaItemId: t.Optional(t.String())
    })

    export type setDailyRequestSchema = typeof setDailyRequestSchema.static


    export const setDailyResponseSchema = t.Object({
        id: t.String(),
        gameType: t.Enum(GameType),
        challengeDate: t.Date(),
        isActive: t.Boolean(),
        mediaItem: t.Object({
            id: t.String(),
            title: t.String(),
            type: t.String(),
            releaseYear: t.Number(),
            genres: t.Array(t.String()),
            posterUrl: t.Nullable(t.String())
        })
    })

    export type setDailyResponseSchema = typeof setDailyResponseSchema.static;

    export const todayResponseSchema = t.Object({
        challengeId: t.String(),
        gameType: t.Enum(GameType),
        challengeDate: t.Date(),
    })

    export type todayResponseSchema = typeof todayResponseSchema.static;


    export const errorSchema = t.Object({
        error: t.String()
    })

    export type errorSchema = typeof errorSchema.static;
}