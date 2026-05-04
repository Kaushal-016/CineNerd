import { prisma } from "../../db";
import { tmdbService } from "./tmdb/tmdb.service";
import { geminiService } from "./tmdb/gemini/gemini.service";

export abstract class mediaService {
    static async seedMedia(type: "movie" | "show", count: number, page: number = 1) {
        const items = type === "movie"
            ? await tmdbService.fetchTopRatedMovies(count, page)
            : await tmdbService.fetchTopRatedShows(count, page);

        let seeded = 0;
        let skipped = 0;

        for (const item of items) {
            const existing = await prisma.mediaItem.findUnique({
                where: { tmdbId: item.tmdbId },
            });

            if (existing) {
                console.log(`Skipping: ${item.title} (already exists)`);
                skipped++;
                continue;
            }

            // generate hints before the transaction to avoid timeout
            const hints = await geminiService.generateHints(
                item.title,
                item.releaseYear,
                item.genres,
                item.type
            );

            // atomic — both MediaItem and Hints are created together
            await prisma.$transaction(async (tx) => {
                const mediaItem = await tx.mediaItem.create({
                    data: {
                        tmdbId: item.tmdbId,
                        type: item.type,
                        title: item.title,
                        releaseYear: item.releaseYear,
                        genres: item.genres,
                        posterUrl: item.posterUrl,
                        popularity: item.popularity,
                    },
                });

                for (const hint of hints) {
                    await tx.hint.create({
                        data: {
                            mediaItemId: mediaItem.id,
                            hintNumber: hint.hintNumber,
                            content: hint.content,
                            isApproved: false,
                        },
                    });
                }
            });

            console.log(`Seeded: ${item.title} (${item.releaseYear})`);
            seeded++;
        }

        return { seeded, skipped };
    }

    static async addMediaByTmdbId(tmdbId: string, type: "movie" | "show") {
        const existing = await prisma.mediaItem.findUnique({
            where: { tmdbId },
        });

        if (existing) {
            throw new Error("Media item already exists");
        }

        const item = type === "movie"
            ? await tmdbService.fetchMovie(tmdbId)
            : await tmdbService.fetchShow(tmdbId);

        const hints = await geminiService.generateHints(
            item.title,
            item.releaseYear,
            item.genres,
            item.type
        );

        const mediaItem = await prisma.$transaction(async (tx) => {
            const created = await tx.mediaItem.create({
                data: {
                    tmdbId: item.tmdbId,
                    type: item.type,
                    title: item.title,
                    releaseYear: item.releaseYear,
                    genres: item.genres,
                    posterUrl: item.posterUrl,
                    popularity: item.popularity,
                },
            });

            for (const hint of hints) {
                await tx.hint.create({
                    data: {
                        mediaItemId: created.id,
                        hintNumber: hint.hintNumber,
                        content: hint.content,
                        isApproved: false,
                    },
                });
            }

            return created;
        });

        return {
            id: mediaItem.id,
            title: mediaItem.title,
            type: mediaItem.type,
            releaseYear: mediaItem.releaseYear,
            hintsGenerated: hints.length,
        };
    }

    static async generateHintsForMedia(mediaItemId: string) {
        const mediaItem = await prisma.mediaItem.findUnique({
            where: { id: mediaItemId },
        });

        if (!mediaItem) {
            throw new Error("Media item not found");
        }

        const existingCount = await prisma.hint.count({
            where: { mediaItemId },
        });

        if (existingCount >= 5) {
            throw new Error("Hints already exist for this media item");
        }

        const hints = await geminiService.generateHints(
            mediaItem.title,
            mediaItem.releaseYear,
            mediaItem.genres,
            mediaItem.type as "movie" | "show"
        );

        for (const hint of hints) {
            await prisma.hint.create({
                data: {
                    mediaItemId,
                    hintNumber: hint.hintNumber,
                    content: hint.content,
                    isApproved: false,
                },
            });
        }

        return { message: "Hints generated", count: hints.length };
    }

    static async approveAllHints(mediaItemId: string) {
        const mediaItem = await prisma.mediaItem.findUnique({
            where: { id: mediaItemId },
        });

        if (!mediaItem) {
            throw new Error("Media item not found");
        }

        const pendingCount = await prisma.hint.count({
            where: { mediaItemId, isApproved: false },
        });

        if (pendingCount === 0) {
            throw new Error("No pending hints found for this media item");
        }

        await prisma.hint.updateMany({
            where: { mediaItemId, isApproved: false },
            data: { isApproved: true },
        });

        return { message: "All hints approved", approved: pendingCount };
    }

    static async approveHint(hintId: string) {
        const hint = await prisma.hint.findUnique({
            where: { id: hintId },
        });

        if (!hint) {
            throw new Error("Hint not found");
        }

        await prisma.hint.update({
            where: { id: hintId },
            data: { isApproved: true },
        });

        return { message: "Hint approved" };
    }

    static async getPendingHints() {
        const hints = await prisma.hint.findMany({
            where: { isApproved: false },
            include: {
                mediaItem: {
                    select: { title: true, releaseYear: true }
                }
            },
            orderBy: [
                { mediaItem: { title: "asc" } },
                { hintNumber: "asc" }
            ]
        });

        return hints.map(hint => ({
            hintId: hint.id,
            hintNumber: hint.hintNumber,
            content: hint.content,
            mediaItem: hint.mediaItem.title,
            releaseYear: hint.mediaItem.releaseYear,
        }));
    }

    static async getDemoMedia(mediaItemId: string) {
        const mediaItem = await prisma.mediaItem.findUnique({
            where: { id: mediaItemId },
            include: {
                hints: {
                    where: { isApproved: true },
                    orderBy: { hintNumber: "asc" },
                    select: {
                        hintNumber: true,
                        content: true,
                    },
                },
            },
        });

        if (!mediaItem) {
            throw new Error("Media item not found");
        }

        return {
            id: mediaItem.id,
            title: mediaItem.title,
            type: mediaItem.type,
            releaseYear: mediaItem.releaseYear,
            genres: mediaItem.genres,
            posterUrl: mediaItem.posterUrl,
            hints: mediaItem.hints,
        };
    }

    static async getAllMedia() {
        const items = await prisma.mediaItem.findMany({
            select: {
                id: true,
                title: true,
                type: true,
                releaseYear: true,
                posterUrl: true,
                genres: true,
            },
            orderBy: { title: 'asc' }
        })
        return items
    }

    static async suggestCine(query: string){
        const results = await prisma.mediaItem.findMany({
            where:{
                title:{
                    contains: query,
                    mode: 'insensitive'
                }
            },
            select: {
                title: true,
                releaseYear: true,
            },
            take:6,
            orderBy:{popularity: 'desc'}
        })

        return results;
    }
}
