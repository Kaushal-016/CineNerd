import { createContext } from "react";

export type GameSession = {
    sessionId: string
    hints: string[]
    guessCount: number
    status: 'in_progress' | 'won' | 'lost' | 'abandoned'
    potentialScore: number
    hintsUsed: number
    startedAt: string
    isDaily: boolean
}

export type GuessResult = {
    isCorrect: boolean
    hintsUsed: number
    score: number
    status: string
    correctAnswer: string | null
    posterUrl: string | null
}

export type GameContextType = {
    session: GameSession | null
    startGame: (isDaily: boolean, genres?: string[]) => Promise<void>
    getNextHint: () => Promise<void>
    submitGuess: (guessedText: string) => Promise<GuessResult>
    abandonGame: () => Promise<void>
    resetSession: () => void
}

export const GameContext = createContext<GameContextType | null>(null)
