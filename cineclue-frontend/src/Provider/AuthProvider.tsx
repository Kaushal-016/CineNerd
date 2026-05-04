import { useState, useEffect } from "react";
import { edenContext } from "./eden";
import { AuthContext, type AuthUser} from "./AuthContext";


export function AuthProvider({children}: {children: React.ReactNode}){
    const [user, setUser] = useState<AuthUser>(null)
    const [initialized, setInitialized] = useState(false)

    useEffect(() => {
        edenContext.auth.me.get().then(({data, error}) => {
            if (!error && data) {
                setUser({ userId: data.userId, username: data.username, isGuest: data.isGuest, isAdmin: data.isAdmin })
                setInitialized(true)
                return
            }
            return edenContext.auth.guest.post({}).then(({data, error}) => {
                if (!error && data) {
                    setUser({ userId: data.userId, username: data.username, isGuest: true, isAdmin: false })
                }
            })
        }).finally(() => setInitialized(true))
    }, [])

    const login = async (email:string, password: string) =>{
        const {data, error} = await edenContext.auth.login.post({email, password})
        if(error) {
            throw new Error(error.value.message)
        }
        setUser({userId: data.userId, username: data.username, isGuest: data.isGuest, isAdmin: data.isAdmin})
    }

    const register = async (username: string, email: string, password: string) => {
        const {data, error} = await edenContext.auth.register.post({username, email, password})
        if(error) {
            throw new Error(error.value.message)
        }
        setUser({userId: data.userId, username: data.username, isGuest: data.isGuest, isAdmin: data.isAdmin})
    }

    const continueAsGuest = async () =>{
        const {data, error} = await edenContext.auth.guest.post({})
        if(error) {
            throw new Error('Failed to continue as guest')
        }
        setUser({userId: data.userId, username: data.username, isGuest: data.isGuest, isAdmin: data.isAdmin})
    }
    const logout = () =>{
        setUser(null)
    }
    if (!initialized) return null

    return (
        <AuthContext.Provider value={{user, login, register, continueAsGuest, logout}}>
            {children}
        </AuthContext.Provider>
    )
}

