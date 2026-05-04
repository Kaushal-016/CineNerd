import Elysia from "elysia";
import { authMiddleware } from "../../middleware/auth.middleware";
import { gameModel } from "./game.model";
import { gameService } from "./game.service";
import { rateLimit } from "elysia-rate-limit";


export const gameRoutes = new Elysia({prefix: '/game'})
    .use(authMiddleware)
    .use(rateLimit({
        scoping: 'scoped',
        duration: 60_000,
        max: 20,
        errorResponse: "Too many requests"
      }))
    .post('/start', async({body, user, set}) => {
        if(!user){
            set.status = 401
            return { error: 'Authentication Required' }
        }

        try {
            const result = await gameService.startGame(user.userId, body.isDaily, body?.genres)
            set.status = 201
            return result
        } catch(e) {
            set.status = 400
            return { error: e instanceof Error ? e.message : 'Bad request' }
        }
    },{
        body: gameModel.startGameSchema,
        response:{
            201: gameModel.startGameResponseSchema,
            400: gameModel.errorSchema,
            401: gameModel.errorSchema
        }
    })
    .use(rateLimit({
        scoping:'scoped',
        duration: 60_000,
        max: 30,
        errorResponse: "Too many requests"
      }))
    .post('/:sessionId/hint', async({params, user, set})=>{
        if(!user){
            set.status = 401
            return { error: 'Authentication Required' }
        }

        try {
            const result = await gameService.getNextHint(params.sessionId, user.userId)
            return result
        } catch(e) {
            if(e instanceof Error) {
                if(e.message === 'Session not found') {
                    set.status = 404
                    return { error: e.message }
                }
                else if(e.message === 'Forbidden') {
                    set.status = 403
                    return { error: e.message }
                }
                else {
                    set.status = 400
                    return { error: e.message }
                }
            }
            set.status = 500
            return { error: 'Internal Server Error' }
        }
    },{
        response:{
            200: gameModel.hintResponseSchema,
            400: gameModel.errorSchema,
            401: gameModel.errorSchema,
            403: gameModel.errorSchema,
            404: gameModel.errorSchema,
            500: gameModel.errorSchema
        }
    })
    .use(rateLimit({
        scoping:'scoped',
        duration: 60_000,
        max: 30,
        errorResponse: "Too many requests"
      }))
    .post('/:sessionId/guess', async({params, user, body, set})=>{
        if(!user){
            set.status=401
            return {
                error: 'Authentication Required'
            }
        }
        try{
            const result = await gameService.submitGuess(params.sessionId, user.userId, body.guessedText)
            return {
                isCorrect: result.isCorrect,
                hintsUsed: result.hintsUsed,
                score: result.score,
                status: result.status,
                correctAnswer: result.correctAnswer ?? null,
                posterUrl: result.posterUrl ?? null,
                timeTakenSecs: result.timeTakenSecs ?? null,
            }

        }
        catch(e){
            if(e instanceof Error) {
                if(e.message === 'Session not found') {
                    set.status = 404
                    return { error: e.message }
                }
                else if(e.message === 'Forbidden') {
                    set.status = 403
                    return { error: e.message }
                }
                else {
                    set.status = 400
                    return { error: e.message }
                }
            }
            set.status = 500
            return { error: 'Internal Server Error' }
        }
    },{
        body: gameModel.guessSchema,
        response:{
            200: gameModel.guessSchemaResponse,
            401: gameModel.errorSchema,
            404: gameModel.errorSchema,
            403: gameModel.errorSchema,
            400: gameModel.errorSchema,
            500: gameModel.errorSchema
        }
    })
    .use(rateLimit({
        scoping: 'scoped',
        duration: 60_000,
        max: 20,
        errorResponse: "Too many requests"
      }))
    .post('/:sessionId/abandon', async({params, user, set}) => {
        if(!user){
            set.status = 401
            return {
                error: 'Authentication Required'
            }
        }
        try{
            const result = await gameService.abandonGame(params.sessionId, user.userId)
            return result
        }
        catch(e){
            if(e instanceof Error){
                if(e.message === 'Session not found'){
                    set.status=404
                    return {
                        error: e.message
                    }
                }
                else if(e.message === 'Forbidden'){
                    set.status = 403
                    return {
                        error: e.message
                    }
                }
                else if(e.message === 'Game is not in progress'){
                    set.status = 400
                    return {
                        error: e.message
                    }
                }
            }
            set.status = 500
            return {
                error: 'Internal Server Error'
            }
        }
    },{
        response:{
            200: gameModel.abandonSchemaResponse,
            401: gameModel.errorSchema,
            404: gameModel.errorSchema,
            403: gameModel.errorSchema,
            400: gameModel.errorSchema,
            500: gameModel.errorSchema
        }
    })
    .use(rateLimit({
        scoping:'scoped',
        duration: 60_000,
        max: 30,
        errorResponse: "Too many requests"
      }))
    .get('/history', async({user, set})=>{
        if(!user){
            set.status= 401
            return {
                error: 'Authentication Required'
            }
        }
        try{
            const result = await gameService.getHistory(user.userId)
            return result
        }catch{
            set.status=500
            return {
                error: 'Internal server error'
            }
        }
    },{
        response:{
            200: gameModel.historyResponseSchema,
            401: gameModel.errorSchema,
            500: gameModel.errorSchema
        }
    })
