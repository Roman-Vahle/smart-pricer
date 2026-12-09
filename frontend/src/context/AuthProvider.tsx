
import { useState, type ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import type { User } from '../types/auth'

type AuthProviderProps = {
    children: ReactNode
}

function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null)
    const [token, setToken] = useState<string | null>(null)

    function login(user: User, token: string) {
        setUser(user)
        setToken(token)
    }

    function logout() {
        setUser(null)
        setToken(null)
    }

    return (
        <AuthContext.Provider value={{ user, token, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider
