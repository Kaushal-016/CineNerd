import { prisma } from "../../db";
import { GameType } from "../../db/generated/prisma/enums";

export abstract class dailyService{
    static async setDailyChallenge(gameType: GameType, mediaItemId?: string){
        const today = new Date();
        today.setHours(0,0,0,0);
        
        const existing = await prisma.dailyChallenge.findFirst({
            where:{
                gameType: gameType,
                challengeDate: today,
            }
        })

        if(existing){
            throw new Error('Daily challenge already set for today')
        }

        let picked;

        if(mediaItemId){
            const mediaItem = await prisma.mediaItem.findUnique({
                where: { id: mediaItemId },
                include: {
                    _count: {
                        select: { hints: { where: { isApproved: true } } }
                    }
                }
            })

            if(!mediaItem){
                throw new Error('Media item not found')
            }

            if(mediaItem._count.hints < 5){
                throw new Error("Media item doesn't have 5 approved hints")
            }

            picked = mediaItem
        } else {
            const thirtyDays = new Date();
            thirtyDays.setDate(thirtyDays.getDate()-30)
            const recentChallenge = await prisma.dailyChallenge.findMany({
                where:{
                    gameType: gameType,
                    challengeDate: {
                        gte: thirtyDays
                    }
                }
            })

            const recentMediaIds = recentChallenge.map( c => c.mediaItemId)

            const eligibleMedia = await prisma.mediaItem.findMany({
                where:{
                    id:{
                        notIn: recentMediaIds
                    },
                    hints:{
                        every:{
                            isApproved: true,
                        }
                    }
                },
                include:{
                    _count:{
                        select:{ hints: true}
                    }
                }
            })

            const filtermedia = eligibleMedia.filter(
                (m) => m._count.hints === 5
            )

            if(filtermedia.length === 0){
                throw new Error('No eligible media available')
            }

            const randomIndex = Math.floor(Math.random()*filtermedia.length);
            picked = filtermedia[randomIndex]
        }

        const challenge = await prisma.dailyChallenge.create({
            data:{
                mediaItemId: picked.id,
                gameType: gameType,
                challengeDate: today,
                isActive: true
            }
        })

        return {
            id: challenge.id,
            gameType: challenge.gameType,
            challengeDate: challenge.challengeDate,
            isActive: challenge.isActive,
            mediaItem: {
                id: picked.id,
                title: picked.title,
                type: picked.type,
                releaseYear: picked.releaseYear,
                genres: picked.genres,
                posterUrl: picked.posterUrl,
            }
        }
    }

    static async getTodayChallenge(gameType: GameType){
        const today = new Date();
        today.setHours(0,0,0,0)

        const challenge = await prisma.dailyChallenge.findFirst({
            where:{
                gameType: gameType,
                challengeDate: today,
                isActive: true,
            },
            include:{
                mediaItem: true
            }
        })

        if(!challenge){
            throw new Error('No daily challenge set for today')
        }

        return {
            challengeId: challenge.id,
            gameType: challenge.gameType,
            challengeDate: challenge.challengeDate,
            mediaItem: {
                id: challenge.mediaItem.id,
                title: challenge.mediaItem.title,
                type: challenge.mediaItem.type,
                releaseYear: challenge.mediaItem.releaseYear,
                genres: challenge.mediaItem.genres,
                posterUrl: challenge.mediaItem.posterUrl,
            }
        }
    }
}