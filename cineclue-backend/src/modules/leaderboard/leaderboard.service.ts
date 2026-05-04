import { prisma } from "../../db";
import { GameType, LeaderboardPeriod } from "../../db/generated/prisma/enums";


export abstract class leaderboardService{
    static async updateOnGameComplete(userId: string, gameType: GameType, score: number, hintsUsed: number,won: boolean ){
        const user = await prisma.user.findUnique({ where: { id: userId }, select: { isGuest: true } })
        if (user?.isGuest) return

        const existing = await prisma.leaderboard.findUnique({
            where:{
                userId_gameType_period:{
                    userId,
                    gameType,
                    period: LeaderboardPeriod.alltime,
                }
            }
        })

        if(existing){
            const newGamesPlayed = existing.gamesPlayed + 1
            const newGamesWon = existing.gamesWon + (won ? 1: 0)
            const newTotalScore = existing.totalScore + score
            const newAvgHints = won 
                ? ((existing.avgHintsUsed * existing.gamesWon) + hintsUsed) / newGamesWon
                : existing.avgHintsUsed

            await prisma.leaderboard.update({
                where:{
                    userId_gameType_period: ({
                        userId,
                        gameType,
                        period: LeaderboardPeriod.alltime,
                    })
                },
                data:{
                    totalScore: newTotalScore,
                    gamesPlayed: newGamesPlayed,
                    gamesWon: newGamesWon,
                    avgHintsUsed: newAvgHints
                }
            })
        } else{
            await prisma.leaderboard.create({
                data:{
                    userId,
                    gameType,
                    period: LeaderboardPeriod.alltime,
                    totalScore: score,
                    gamesPlayed: 1,
                    gamesWon: won ? 1:0,
                    avgHintsUsed: won ? hintsUsed:0,
                }
            })
        }
    }

    static async getDailyLeaderboard(){
        const today = new Date()
        today.setHours(0,0,0,0)

        const daily = await prisma.dailyChallenge.findFirst({
            where: {
                challengeDate: today,
                isActive: true
            }
        })

        if(!daily){
            throw new Error('No daily challenge is set')
        }

        const sessions = await prisma.gameSession.findMany({
            where:{
                dailyChallengeId: daily.id,
                status: "won"
            },
            include:{
                user: {
                    select: {
                        username: true
                    }
                }
            },
            orderBy: [ {score: 'desc'}, {hintsUsed: 'asc'}, {timeTakenSecs: 'asc'}], take: 50
        })

        return sessions.map((s,index) => ({
            rank: index+1,
            username: s.user.username,
            score: s.score,
            hintsUsed: s.hintsUsed,
            timeTakenSecs: s.timeTakenSecs
        }))
    }

    static async getAllTimeLeaderboard(page = 1){
        const pageSize = 50
        const skip = (page - 1) * pageSize

        const entries = await prisma.leaderboard.findMany({
            where:{
                period: "alltime",
                gameType: "cineclue",
                user: { isGuest: false }
            },
            include:{
                user: {
                    select:{
                        username: true
                    }
                }
            },
            orderBy: {
                totalScore: 'desc',
            },
            skip: skip,
            take: pageSize
        })
        return entries.map((entry, index) => ({
            rank: skip + index +1,
            username: entry.user.username,
            totalScore: entry.totalScore,
            gamesPlayed: entry.gamesPlayed,
            gamesWon: entry.gamesWon,
            avgHintsUsed: Math.round(entry.avgHintsUsed * 10)/10
        }))
    }

    static async getMyRank(userId: string){
        const myEntry = await prisma.leaderboard.findUnique({
            where:{
                userId_gameType_period:{
                    userId,
                    gameType: "cineclue",
                    period: "alltime"
                }
            }
        })

        if(!myEntry){
            throw new Error('Play games to get your rank')
        }

        const above = await prisma.leaderboard.count({
            where:{
                period: "alltime",
                gameType: "cineclue",
                user: { isGuest: false },
                totalScore: {
                    gt: myEntry.totalScore
                }
            }
        })

        return {
            rank: above +1,
            totalScore: myEntry.totalScore,
            gamesPlayed: myEntry.gamesPlayed,
            gamesWon: myEntry.gamesWon,
            avgHintsUsed: Math.round(myEntry.avgHintsUsed * 10) / 10
        }
    }
}