import { createContext } from 'react'
import type { User } from '../types/auth'

export type AuthContextType = {
    user: User | null
    login: (user: User) => void
    updateAccount: (user: User | null) => void
    logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType | undefined>(
    undefined
)