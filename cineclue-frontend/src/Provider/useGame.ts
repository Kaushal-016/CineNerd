import { useContext } from "react";
import { GameContext } from "./GameContext";

export const useGame = () => {
    const ctx = useContext(GameContext)
    if(!ctx){
        throw new Error('useGame must be inside GameProvider')
    }
    return ctx
}
