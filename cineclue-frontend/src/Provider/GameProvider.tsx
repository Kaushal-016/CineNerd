import { useState } from "react";
import { edenContext } from "./eden";
import { GameContext, type GameSession, type GuessResult } from "./GameContext";

export function GameProvider({children}: {children: React.ReactNode}){
    const [session, setSession] = useState<GameSession | null>(null)

    const startGame = async (isDaily: boolean, genres?: string[]) => {
        const {data, error} = await edenContext.game.start.post({isDaily, genres})
        if(error) {
            throw new Error('error' in error.value ? error.value.error : error.value.summary ?? 'Failed to start game')
        }
        setSession({
            sessionId: data.sessionId,
            hints: [data.firstHint.content],
            guessCount: 0,
            status: 'in_progress',
            potentialScore: data.potentialScore,
            hintsUsed: data.hintsUsed,
            startedAt: data.startedAt,
            isDaily: data.isDaily,
        })
    }

    const getNextHint = async () => {
        if(!session) throw new Error('No active session')
        const {data, error} = await edenContext.game({sessionId: session.sessionId}).hint.post({})
        if(error) {
            throw new Error('error' in error.value ? error.value.error : error.value.summary ?? 'Failed to get hint')
        }
        setSession(prev => prev ? {
            ...prev,
            hints: [...prev.hints, data.content],
            hintsUsed: data.hintsUsed,
            potentialScore: data.potentialScore,
        } : null)
    }

    const submitGuess = async (guessedText: string): Promise<GuessResult> => {
        if(!session) throw new Error('No active session')
        const {data, error} = await edenContext.game({sessionId: session.sessionId}).guess.post({guessedText})
        if(error) {
            throw new Error('error' in error.value ? error.value.error : error.value.summary ?? 'Failed to submit guess')
        }
        setSession(prev => prev ? {
            ...prev,
            guessCount: prev.guessCount + 1,
            status: data.status as GameSession['status'],
            hintsUsed: data.hintsUsed,
        } : null)
        return data
    }

    const resetSession = () => {
        setSession(null)
    }

    const abandonGame = async () => {
        if(!session) throw new Error('No active session')
        const {error} = await edenContext.game({sessionId: session.sessionId}).abandon.post({})
        if(error) {
            throw new Error('error' in error.value ? error.value.error : error.value.summary ?? 'Failed to abandon game')
        }
        setSession(prev => prev ? {...prev, status: 'abandoned'} : null)
    }

    return(
        <GameContext.Provider value={{session, startGame, getNextHint, submitGuess, abandonGame, resetSession}}>
            {children}
        </GameContext.Provider>
    )
}
