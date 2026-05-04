import { createContext } from "react";

export type AuthUser = {
    userId: string
    username: string
    isGuest: boolean
    isAdmin: boolean
} | null

export type AuthContextType = {
    user: AuthUser
    login: (email: string, password: string) => Promise<void>
    register: (username: string, email: string, password: string) => Promise<void>
    continueAsGuest: () => Promise<void>
    logout: () => void
}

export const AuthContext = createContext<AuthContextType | null>(null)
