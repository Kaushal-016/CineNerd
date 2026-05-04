
const BASE_SCORE_PER_HINT: Record <number, number> = {
    1: 500,
    2: 400,
    3: 300,
    4: 200,
    5: 100
}


export function calculateScore(hintsused: number):number{
    return BASE_SCORE_PER_HINT[hintsused] ?? 0;
}

export function potentialScore(hintsused:number): number{
    return BASE_SCORE_PER_HINT[hintsused+1] ?? 0;
}

export function normalizeGuess(text: string): string {
    return text
        .toLowerCase()
        .trim()
}

export function timeBonus(secondsTaken: number): number{
    return Math.max(0, Math.floor(100 * (1 - secondsTaken / 120)))
}