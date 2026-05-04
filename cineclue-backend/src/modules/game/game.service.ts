import { prisma } from "../../db";
import { GameStatus, GameType } from "../../db/generated/prisma/enums";
import { leaderboardService } from "../leaderboard/leaderboard.service";
import { calculateScore, normalizeGuess, potentialScore, timeBonus } from "./scoring";


export abstract class gameService{
    static async startGame(userId: string, isDaily: boolean, genres?: string[]){
        let mediaItemId: string;
        let dailyChallengeId: string | null = null;
        if(isDaily){
            const today = new Date();
            today.setHours(0,0,0,0);
            const daily = await prisma.dailyChallenge.findFirst({
                where:{
                    gameType: GameType.cineclue,
                    isActive: true,
                    challengeDate: today,
                },
                include:{
                    mediaItem: true
                }
            })
            if(!daily){
                throw new Error(" No daily challenge today");
            }

            const existing = await prisma.gameSession.findFirst({
                where:{
                    userId,
                    dailyChallengeId: daily.id,
                    status: { in: [GameStatus.in_progress, GameStatus.won]}
                }

            })
            if(existing){
                throw new Error("You already played today's challenge")
            }
            mediaItemId = daily.mediaItem.id;
            dailyChallengeId= daily.id
        }
        else{
            const playedIds = (await prisma.gameSession.findMany({
                where: {
                    userId,
                    status: { in: [GameStatus.won, GameStatus.lost] },
                },
                select: { mediaItemId: true },
                distinct: ['mediaItemId'],
            })).map(s => s.mediaItemId)

            const candidates = await prisma.mediaItem.findMany({
                where: {
                    id: { notIn: playedIds.length ? playedIds : ['__none__'] },
                    hints: { some: { isApproved: true } },
                    ...(genres?.length ? { genres: { hasSome: genres } } : {}),
                },
                select: { id: true },
            })

            if(candidates.length === 0){
                if(genres?.length){
                    throw new Error("No content available for selected genres")
                }
                throw new Error("You've played all available games. Check back later for new content!")
            }
            mediaItemId = candidates[Math.floor(Math.random() * candidates.length)].id
        }
        
        const hint = await prisma.hint.findFirst({
            where:{
                mediaItemId,
                hintNumber:1,
                isApproved: true
            }
        })

        if(!hint){
            throw new Error("content error: hint missing")
        }

        const session = await prisma.gameSession.create({
            data:{
                userId,
                mediaItemId,
                dailyChallengeId,
                gameType: GameType.cineclue,
                status: GameStatus.in_progress,
                hintsUsed: 1,
                isDaily
            }
        })

        return {
            sessionId: session.id,
            isDaily: session.isDaily,
            hintsUsed: session.hintsUsed,
            firstHint: {
                hintNumber: hint.hintNumber,
                content: hint.content,
            },
            potentialScore: calculateScore(1),
            startedAt: session.startedAt.toISOString(),
        }
    }


    static async getNextHint(sessionId: string, userId: string){
        const session = await prisma.gameSession.findUnique({
            where:{
                id: sessionId
            }
        })

        if(!session){
            throw new Error('Session not found')
        }

        if(session.userId !== userId){
            throw new Error('Forbidden')
        }

        if(session.status !== GameStatus.in_progress){
            throw new Error('Game is not in progress')
        }

        if(session.hintsUsed >=5){
            throw new Error('No more hints available')
        }

        let newHintsUsed = session.hintsUsed + 1;

        const updateSession = await prisma.gameSession.update({
            where:{
                id: sessionId,
            },
            data:{
                hintsUsed: newHintsUsed
            }
        })

        const nextHint = await prisma.hint.findFirst({
            where:{
                mediaItemId: updateSession.mediaItemId,
                hintNumber: updateSession.hintsUsed,
                isApproved: true
            }
        })

        if(!nextHint){
            throw new Error('Content error: hint missing')
        }

        return {
            hintNumber: nextHint.hintNumber,
            content: nextHint.content,
            hintsUsed: newHintsUsed,
            hintsRemaining: 5 - newHintsUsed,
            potentialScore: calculateScore(newHintsUsed)
        }

    }

    static async submitGuess(sessionId: string, userId: string, guessedText: string){
        const session = await prisma.gameSession.findFirst({
            where:{
                id: sessionId
            },
            include:{
                mediaItem: true
            }
        })

        if(!session){
            throw new Error('Session not found')
        }

        if(session.userId !== userId){
            throw new Error('Forbidden')
        }

        if(session.status !== GameStatus.in_progress){
            throw new Error('Game is not in progress')
        }

        const isCorrect = normalizeGuess(guessedText) === normalizeGuess(session.mediaItem.title);

        await prisma.guess.create({
            data:{
                gameSessionId: sessionId,
                guessedText,
                isCorrect,
                hintNumberAtGuess: session.hintsUsed
            }
        })

        if(isCorrect){
            const timeTakenSecs = Math.floor((Date.now() - session.startedAt.getTime()) / 1000)
            const base = calculateScore(session.hintsUsed)
            const bonus = session.isDaily ? timeBonus(timeTakenSecs) : 0
            const score = base + bonus
            await prisma.gameSession.update({
                where:{
                    id: sessionId
                },
                data:{
                    status: GameStatus.won,
                    score,
                    timeTakenSecs,
                    completedAt: new Date()
                }
            })
            await leaderboardService.updateOnGameComplete(session.userId, session.gameType, score, session.hintsUsed, true)
            return {
                isCorrect: true,
                hintsUsed: session.hintsUsed,
                score,
                status: GameStatus.won,
                correctAnswer: session.mediaItem.title,
                posterUrl: session.mediaItem.posterUrl,
                timeTakenSecs,
            }
        }
        if(session.hintsUsed === 5){
            const timeTakenSecs = Math.floor((Date.now() - session.startedAt.getTime()) / 1000)
            await prisma.gameSession.update({
                where:{
                    id: sessionId,
                },
                data:{
                    status: GameStatus.lost,
                    score: 0,
                    timeTakenSecs,
                    completedAt: new Date(),
                }
            })
            await leaderboardService.updateOnGameComplete(session.userId, session.gameType, 0, session.hintsUsed, false)
            return{
                isCorrect: false,
                hintsUsed: session.hintsUsed,
                score: 0,
                status: GameStatus.lost,
                correctAnswer: session.mediaItem.title,
                posterUrl: session.mediaItem.posterUrl,
                timeTakenSecs,
            }
        }
        return {
            isCorrect: false,
            hintsUsed: session.hintsUsed,
            score:0,
            status: GameStatus.in_progress,
            correctAnswer: null,
            posterUrl: null,
            timeTakenSecs: null,
        }
    }


    static async abandonGame(sessionId: string, userId: string){
        const session = await prisma.gameSession.findUnique({
            where:{
                id: sessionId
            }
        })

        if(!session){
            throw new Error('Session not found')
        }

        if(session.userId !== userId){
            throw new Error('Forbidden')
        } 

        if(session.status !== GameStatus.in_progress){
            throw new Error('Game is not in progress')
        }

        await prisma.gameSession.update({
            where:{
                id: sessionId
            },
            data:{
                status: GameStatus.abandoned,
                completedAt: new Date()
            }
        })

        return {
            message: 'Game abandoned'
        }
    }

    static async getHistory(userId: string){
        const sessions = await prisma.gameSession.findMany({
            where:{
                userId,
                status: { not: GameStatus.in_progress }
            },
            include:{
                mediaItem: true
            },
            orderBy:{
                startedAt: 'desc'
            }
        })

        return sessions.map(session => ({
            sessionId: session.id,
            status: session.status,
            score: session.score,
            hintsUsed: session.hintsUsed,
            isDaily: session.isDaily,
            startedAt: session.startedAt.toISOString(),
            completedAt: session.completedAt ? session.completedAt.toISOString() : null,
            mediaItem: {
                title: session.mediaItem.title,
                type: session.mediaItem.type,
                releaseYear: session.mediaItem.releaseYear,
                posterUrl: session.mediaItem.posterUrl,
            }
        }))
    }
}